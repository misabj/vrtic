import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/server/auth/password";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("tacna-lozinka-123");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("tacna-lozinka-123", hash)).toBe(true);
    expect(await verifyPassword("pogresna-lozinka", hash)).toBe(false);
  });

  it("uses a random salt", async () => {
    expect(await hashPassword("ista")).not.toBe(await hashPassword("ista"));
  });

  it("rejects malformed hashes without throwing", async () => {
    expect(await verifyPassword("x", "nije-hash")).toBe(false);
    expect(await verifyPassword("x", "scrypt$1$2$3$$")).toBe(false);
  });
});
