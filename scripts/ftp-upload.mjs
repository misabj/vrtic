// Uploads a local folder to the FTP account, reusing one connection.
//
//   node scripts/ftp-upload.mjs <local-folder> <remote-folder> [--netrc <file>] [--host <host>]
//
// Credentials come from a netrc file (default C:\Users\Milos\malavisnja-ftp.txt) and are never printed.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const [localDir, remoteDir] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!localDir || remoteDir === undefined) {
  console.error("Usage: node scripts/ftp-upload.mjs <local-folder> <remote-folder>");
  process.exit(1);
}
const netrc = opt("--netrc", path.join(os.homedir(), "malavisnja-ftp.txt"));
const host = opt("--host", "pcn.rs");

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
};
walk(path.resolve(localDir));

const encode = (p) => p.split("/").map(encodeURIComponent).join("/");
const lines = files.map((file) => {
  const rel = path.relative(path.resolve(localDir), file).split(path.sep).join("/");
  const remote = [remoteDir.replace(/^\/+|\/+$/g, ""), rel].filter(Boolean).join("/");
  return `upload-file = "${file.replaceAll("\\", "/")}"\nurl = "ftp://${host}/${encode(remote)}"`;
});

const configFile = path.join(os.tmpdir(), `ftp-upload-${process.pid}.txt`);
fs.writeFileSync(configFile, lines.join("\n") + "\n");
console.log(`Uploading ${files.length} files to ${remoteDir || "/"} …`);
const started = Date.now();
const result = spawnSync(
  "curl",
  ["--netrc-file", netrc, "--ftp-create-dirs", "--globoff", "--silent", "--show-error", "--fail", "--retry", "3", "-K", configFile],
  { stdio: ["ignore", "ignore", "inherit"] },
);
fs.rmSync(configFile, { force: true });
if (result.status !== 0) {
  console.error(`Upload failed (curl exit ${result.status}).`);
  process.exit(1);
}
console.log(`Done in ${Math.round((Date.now() - started) / 1000)} s.`);
