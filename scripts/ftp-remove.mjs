// Removes files or whole folders on the FTP account.
//
//   node scripts/ftp-remove.mjs <remote-path> [<remote-path> …] [--netrc <file>] [--host <host>]
//
// After a deploy, remove app/.next/server/route-cache: Next.js copies prerendered pages there at runtime
// and would otherwise keep serving the previous version.
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const targets = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const netrc = opt("--netrc", path.join(os.homedir(), "malavisnja-ftp.txt"));
const host = opt("--host", "pcn.rs");
const encode = (p) => p.split("/").map(encodeURIComponent).join("/");

function curl(extra) {
  return spawnSync("curl", ["--netrc-file", netrc, "--silent", "--globoff", ...extra], { encoding: "utf8" });
}

/** Lists a folder; returns null when the path is not a folder. */
function list(dir) {
  const r = curl([`ftp://${host}/${encode(dir)}/`]);
  if (r.status !== 0) return null;
  return r.stdout
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s+/);
      return { isDir: line.startsWith("d"), name: parts.slice(8).join(" ") };
    })
    .filter((e) => e.name && e.name !== "." && e.name !== "..");
}

let files = 0;
let dirs = 0;
function remove(target) {
  const entries = list(target);
  if (entries === null) {
    const r = curl(["-Q", `DELE ${target}`, `ftp://${host}/`, "-o", os.devNull]);
    if (r.status === 0) files++;
    return;
  }
  // Delete files of a folder in one connection, then recurse into subfolders.
  const fileCmds = entries.filter((e) => !e.isDir).flatMap((e) => ["-Q", `DELE ${target}/${e.name}`]);
  for (let i = 0; i < fileCmds.length; i += 200) {
    curl([...fileCmds.slice(i, i + 200), `ftp://${host}/`, "-o", os.devNull]);
  }
  files += fileCmds.length / 2;
  for (const e of entries.filter((e) => e.isDir)) remove(`${target}/${e.name}`);
  curl(["-Q", `RMD ${target}`, `ftp://${host}/`, "-o", os.devNull]);
  dirs++;
}

for (const t of targets) remove(t.replace(/^\/+|\/+$/g, ""));
console.log(`Removed ${files} files and ${dirs} folders.`);
