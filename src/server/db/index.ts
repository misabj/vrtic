import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { drizzle, type SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import { dataDir } from "../env";
import { migrations } from "./migrations";
import * as schema from "./schema";

type Method = "run" | "all" | "values" | "get";

function toParams(params: unknown[]): SQLInputValue[] {
  return params.map((p) => {
    if (p === undefined) return null;
    if (typeof p === "boolean") return p ? 1 : 0;
    if (p instanceof Date) return p.getTime();
    return p as SQLInputValue;
  });
}

function execute(sqlite: DatabaseSync, sql: string, params: unknown[], method: Method) {
  const stmt = sqlite.prepare(sql);
  const values = toParams(params);
  if (method === "run") {
    stmt.run(...values);
    return { rows: [] as unknown[] };
  }
  stmt.setReturnArrays(true);
  if (method === "get") {
    const row = stmt.get(...values);
    return { rows: (row ?? undefined) as unknown as unknown[] };
  }
  return { rows: stmt.all(...values) as unknown[] };
}

export function migrate(sqlite: DatabaseSync) {
  sqlite.exec(
    "CREATE TABLE IF NOT EXISTS _migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at INTEGER NOT NULL)",
  );
  const applied = new Set(
    (sqlite.prepare("SELECT id FROM _migrations").all() as { id: number }[]).map((r) => r.id),
  );
  for (const m of migrations) {
    if (applied.has(m.id)) continue;
    sqlite.exec("BEGIN IMMEDIATE");
    try {
      // Another process (e.g. a parallel build worker) may have applied it meanwhile.
      const done = sqlite.prepare("SELECT 1 FROM _migrations WHERE id = ?").get(m.id);
      if (!done) {
        sqlite.exec(m.sql);
        sqlite
          .prepare("INSERT INTO _migrations (id, name, applied_at) VALUES (?, ?, ?)")
          .run(m.id, m.name, Date.now());
      }
      sqlite.exec("COMMIT");
    } catch (err) {
      sqlite.exec("ROLLBACK");
      throw err;
    }
  }
}

/**
 * Deploys without shell access replace the database by uploading `<db>.next` and restarting:
 * the current file (with its WAL/SHM) is kept as `<db>.bak-<time>` and the new one takes its place.
 */
function adoptPendingDatabase(file: string) {
  const next = `${file}.next`;
  if (!fs.existsSync(next)) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  for (const suffix of ["", "-wal", "-shm"]) {
    if (fs.existsSync(file + suffix)) fs.renameSync(file + suffix, `${file}.bak-${stamp}${suffix}`);
  }
  fs.renameSync(next, file);
}

export function openSqlite(file = path.join(dataDir(), "malavisnja.sqlite")): DatabaseSync {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  adoptPendingDatabase(file);
  const sqlite = new DatabaseSync(file);
  sqlite.exec("PRAGMA busy_timeout = 5000");
  sqlite.exec("PRAGMA journal_mode = WAL");
  sqlite.exec("PRAGMA foreign_keys = ON");
  sqlite.exec("PRAGMA synchronous = NORMAL");
  migrate(sqlite);
  return sqlite;
}

function createDb(sqlite: DatabaseSync) {
  return drizzle(
    async (sql, params, method) => execute(sqlite, sql, params, method),
    // Batches run synchronously inside one transaction, so no other query can interleave.
    async (queries) => {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        const results = queries.map((q) => execute(sqlite, q.sql, q.params, q.method));
        sqlite.exec("COMMIT");
        return results;
      } catch (err) {
        sqlite.exec("ROLLBACK");
        throw err;
      }
    },
    { schema },
  );
}

export type Db = SqliteRemoteDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __mvSqlite?: DatabaseSync; __mvDb?: Db };

export function getSqlite(): DatabaseSync {
  if (!globalForDb.__mvSqlite) globalForDb.__mvSqlite = openSqlite();
  return globalForDb.__mvSqlite;
}

export function getDb(): Db {
  if (!globalForDb.__mvDb) globalForDb.__mvDb = createDb(getSqlite());
  return globalForDb.__mvDb;
}

/** Runs a synchronous function inside a single SQLite transaction. */
export function transaction<T>(fn: (sqlite: DatabaseSync) => T): T {
  const sqlite = getSqlite();
  sqlite.exec("BEGIN IMMEDIATE");
  try {
    const result = fn(sqlite);
    sqlite.exec("COMMIT");
    return result;
  } catch (err) {
    sqlite.exec("ROLLBACK");
    throw err;
  }
}

export { schema };
