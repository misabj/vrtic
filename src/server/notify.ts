import "server-only";
import { spawn } from "node:child_process";
import fs from "node:fs";

const SENDMAIL_PATHS = ["/usr/sbin/sendmail", "/usr/lib/sendmail"];

function clean(value: string): string {
  return value.replace(/[\r\n]+/g, " ").slice(0, 200);
}

/**
 * Sends a plain-text notification through the host's sendmail (available on cPanel).
 * Does nothing when NOTIFY_EMAIL is not set or sendmail is missing (e.g. on Windows).
 */
export async function sendNotification(subject: string, body: string, replyTo?: string): Promise<boolean> {
  const to = process.env.NOTIFY_EMAIL?.trim();
  if (!to) return false;
  const bin = SENDMAIL_PATHS.find((p) => fs.existsSync(p));
  if (!bin) return false;

  const headers = [
    `To: ${clean(to)}`,
    `Subject: =?UTF-8?B?${Buffer.from(clean(subject)).toString("base64")}?=`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
  ];
  if (replyTo && /^[^\s@<>]+@[^\s@<>]+$/.test(replyTo)) headers.push(`Reply-To: ${clean(replyTo)}`);
  const message = `${headers.join("\r\n")}\r\n\r\n${body}\r\n`;

  return new Promise((resolve) => {
    const child = spawn(bin, ["-t", "-i"], { stdio: ["pipe", "ignore", "ignore"] });
    const timer = setTimeout(() => {
      child.kill();
      resolve(false);
    }, 10_000);
    child.on("error", () => {
      clearTimeout(timer);
      resolve(false);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code === 0);
    });
    child.stdin.end(message);
  });
}
