import { describe, expect, it } from "vitest";
import { contactSettingsSchema, defaultSettings, settingsSchemas } from "@/lib/settings-schema";

describe("settings schemas", () => {
  it("accept the default settings", () => {
    for (const [key, schema] of Object.entries(settingsSchemas)) {
      expect(schema.safeParse(defaultSettings[key as keyof typeof defaultSettings]).success, key).toBe(true);
    }
  });

  it("reject invalid links and e-mail", () => {
    const bad = { ...defaultSettings.contact, facebook: "javascript:alert(1)", email: "nije-email" };
    const result = contactSettingsSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });
});
