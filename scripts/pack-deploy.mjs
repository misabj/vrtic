// Builds the site and packs it for cPanel "Setup Node.js App" (Passenger, Linux x64).
//
//   node scripts/pack-deploy.mjs [--data <folder>] [--site https://malavisnja.com] [--with-data]
//
// --data       folder with the database the static pages are built from (default ./data).
//              For later deploys, download the live DATA_DIR from the server first, so the
//              prebuilt pages match what is online.
// --with-data  also packs the database and images (first deploy only). Users and sessions are
//              removed from the packed copy; the first admin comes from ADMIN_EMAIL/ADMIN_PASSWORD.
//
// Output: deploy/malavisnja-app.zip (and deploy/malavisnja-data.zip with --with-data).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const dataDir = path.resolve(root, arg("--data", "data"));
const siteUrl = arg("--site", "https://malavisnja.com");
const withData = args.includes("--with-data");
// --noindex: test copy that search engines must not index.
const noindex = args.includes("--noindex");

const deployDir = path.join(root, "deploy");
const appDir = path.join(deployDir, "app");
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const run = (cmd, cmdArgs, opts = {}) =>
  execFileSync(cmd, cmdArgs, { stdio: "inherit", cwd: root, shell: process.platform === "win32", ...opts });

if (!fs.existsSync(path.join(dataDir, "malavisnja.sqlite"))) {
  console.error(`No database in ${dataDir}. Run "npm run seed" or pass --data.`);
  process.exit(1);
}

console.log(`\n▸ Building against ${dataDir} for ${siteUrl}`);
run(npx, ["next", "build"], {
  env: { ...process.env, NODE_ENV: "production", DATA_DIR: dataDir, SITE_URL: siteUrl, NOINDEX: noindex ? "1" : "", NEXT_TELEMETRY_DISABLED: "1" },
});

console.log("\n▸ Assembling deploy/app");
fs.rmSync(deployDir, { recursive: true, force: true });
fs.mkdirSync(appDir, { recursive: true });
fs.cpSync(path.join(root, ".next/standalone"), appDir, { recursive: true });
fs.cpSync(path.join(root, ".next/static"), path.join(appDir, ".next/static"), { recursive: true });
fs.cpSync(path.join(root, "public"), path.join(appDir, "public"), { recursive: true });
// Only what the server needs ships; any other file next to the project (notes, secrets, .env) stays local.
const keep = new Set([".next", "node_modules", "public", "server.js", "package.json"]);
for (const name of fs.readdirSync(appDir)) {
  if (!keep.has(name)) fs.rmSync(path.join(appDir, name), { recursive: true, force: true });
}
fs.mkdirSync(path.join(appDir, "tmp"), { recursive: true });

console.log("\n▸ Adding Linux sharp binaries");
const sharpVersion = JSON.parse(fs.readFileSync(path.join(root, "node_modules/sharp/package.json"), "utf8")).version;
const sharpTmp = path.join(deployDir, ".sharp-linux");
fs.mkdirSync(sharpTmp, { recursive: true });
fs.writeFileSync(path.join(sharpTmp, "package.json"), '{"private":true}');
run(npm, ["install", `sharp@${sharpVersion}`, "--os=linux", "--cpu=x64", "--libc=glibc", "--no-audit", "--no-fund", "--ignore-scripts"], {
  cwd: sharpTmp,
});
const imgTarget = path.join(appDir, "node_modules/@img");
for (const name of fs.readdirSync(imgTarget)) {
  if (name.includes("win32") || name.includes("darwin")) fs.rmSync(path.join(imgTarget, name), { recursive: true, force: true });
}
for (const name of fs.readdirSync(path.join(sharpTmp, "node_modules/@img"))) {
  if (name.includes("linux-x64")) {
    fs.cpSync(path.join(sharpTmp, "node_modules/@img", name), path.join(imgTarget, name), { recursive: true });
  }
}
fs.rmSync(sharpTmp, { recursive: true, force: true });

// Windows' bsdtar writes zip files; elsewhere use the zip tool.
const zip = (source, target) =>
  process.platform === "win32"
    ? run(path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe"), ["-a", "-c", "-f", target, "."], { cwd: source, shell: false })
    : run("zip", ["-qr", target, "."], { cwd: source });
console.log("\n▸ Zipping");
zip(appDir, path.join(deployDir, "malavisnja-app.zip"));

if (withData) {
  const dataOut = path.join(deployDir, "data");
  fs.mkdirSync(dataOut, { recursive: true });
  const src = new DatabaseSync(path.join(dataDir, "malavisnja.sqlite"));
  src.exec(`VACUUM INTO '${path.join(dataOut, "malavisnja.sqlite").replaceAll("'", "''")}'`);
  src.close();
  const copy = new DatabaseSync(path.join(dataOut, "malavisnja.sqlite"));
  copy.exec("DELETE FROM sessions; DELETE FROM users; DELETE FROM messages;");
  copy.exec("VACUUM");
  copy.close();
  fs.cpSync(path.join(dataDir, "uploads"), path.join(dataOut, "uploads"), { recursive: true });
  zip(dataOut, path.join(deployDir, "malavisnja-data.zip"));
}

const size = (f) => `${(fs.statSync(f).size / 1024 / 1024).toFixed(1)} MB`;
console.log(`\n✓ deploy/malavisnja-app.zip (${size(path.join(deployDir, "malavisnja-app.zip"))})`);
if (withData) console.log(`✓ deploy/malavisnja-data.zip (${size(path.join(deployDir, "malavisnja-data.zip"))})`);
