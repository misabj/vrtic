// Publishes a new version of the code to the cPanel app over FTP (content stays on the server).
//
//   node scripts/deploy-ftp.mjs --site https://malavisnja.pcn.rs [--noindex] [--full] [--skip-download]
//
// 1. Downloads the live database, so prebuilt pages match what is online.
// 2. Builds and packs (scripts/pack-deploy.mjs).
// 3. Uploads .next, server.js and package.json (--full: also node_modules, after a dependency change).
// 4. Removes Next's runtime page cache (app/.next/server/route-cache), otherwise old pages keep being served.
// 5. Touches tmp/restart.txt. If the site still shows the old version, press Restart in Setup Node.js App.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const site = opt("--site", "https://malavisnja.pcn.rs");
const netrc = opt("--netrc", path.join(os.homedir(), "malavisnja-ftp.txt"));
const host = opt("--host", "pcn.rs");
const run = (cmd, cmdArgs) =>
  execFileSync(cmd, cmdArgs, { stdio: "inherit", cwd: root });
const node = (script, scriptArgs) =>
  run(process.execPath, [
    path.join("scripts", script),
    ...scriptArgs,
    "--netrc",
    netrc,
    "--host",
    host,
  ]);

const liveDir = path.join(root, "live-data");
// --skip-download: build from the copy already in live-data (e.g. after refresh-images ran on it).
if (args.includes("--skip-download")) {
  console.log("▸ Using the database already in live-data");
} else {
  console.log("▸ Downloading the live database");
  fs.mkdirSync(liveDir, { recursive: true });
  for (const suffix of ["-wal", "-shm"])
    fs.rmSync(path.join(liveDir, `malavisnja.sqlite${suffix}`), {
      force: true,
    });
  run("curl", [
    "--netrc-file",
    netrc,
    "--silent",
    "--show-error",
    "--fail",
    "-o",
    path.join(liveDir, "malavisnja.sqlite"),
    `ftp://${host}/data/malavisnja.sqlite`,
  ]);
  // A running app keeps recent writes in the WAL file; include it when present.
  try {
    run("curl", [
      "--netrc-file",
      netrc,
      "--silent",
      "--fail",
      "-o",
      path.join(liveDir, "malavisnja.sqlite-wal"),
      `ftp://${host}/data/malavisnja.sqlite-wal`,
    ]);
  } catch {
    // no WAL on the server
  }
}

const packArgs = ["scripts/pack-deploy.mjs", "--data", liveDir, "--site", site];
if (args.includes("--noindex")) packArgs.push("--noindex");
run(process.execPath, packArgs);

console.log("\n▸ Uploading");
const staging = path.join(root, "deploy", "upload");
fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });
const parts = [
  ".next",
  "server.js",
  "package.json",
  ...(args.includes("--full") ? ["node_modules", "public"] : []),
];
for (const part of parts) {
  const from = path.join(root, "deploy", "app", part);
  if (fs.existsSync(from))
    fs.cpSync(from, path.join(staging, part), { recursive: true });
}
node("ftp-upload.mjs", [staging, "app"]);

console.log("\n▸ Clearing the runtime page cache");
node("ftp-remove.mjs", ["app/.next/server/route-cache"]);

fs.writeFileSync(path.join(root, "deploy", "restart.txt"), String(Date.now()));
run("curl", [
  "--netrc-file",
  netrc,
  "--silent",
  "-T",
  path.join(root, "deploy", "restart.txt"),
  `ftp://${host}/app/tmp/restart.txt`,
]);
console.log(
  `\n✓ Uploaded. Open ${site}; if it still shows the old version, press Restart in cPanel → Setup Node.js App.`,
);
