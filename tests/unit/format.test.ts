import { describe, expect, it } from "vitest";
import { freeSpotsLabel, plural, slugify } from "@/lib/format";
import { telHref } from "@/lib/nav";

describe("plural", () => {
  it.each([
    [1, "mesto"],
    [2, "mesta"],
    [4, "mesta"],
    [5, "mesta*"],
    [11, "mesta*"],
    [12, "mesta*"],
    [21, "mesto"],
    [22, "mesta"],
  ])("%i → %s", (n, expected) => {
    expect(plural(n, "mesto", "mesta", "mesta*")).toBe(expected);
  });
});

describe("freeSpotsLabel", () => {
  it("describes free spots in Serbian", () => {
    expect(freeSpotsLabel(0)).toBe("Grupa je popunjena");
    expect(freeSpotsLabel(1)).toBe("1 slobodno mesto");
    expect(freeSpotsLabel(3)).toBe("3 slobodna mesta");
    expect(freeSpotsLabel(8)).toBe("8 slobodnih mesta");
  });
});

describe("slugify", () => {
  it("transliterates Serbian Latin letters", () => {
    expect(slugify("Zima u Maloj višnji")).toBe("zima-u-maloj-visnji");
    expect(slugify("Đački dan – čestitke!")).toBe("djacki-dan-cestitke");
  });
  it("trims separators and limits length", () => {
    expect(slugify("  --Hello  World--  ")).toBe("hello-world");
    expect(slugify("a".repeat(200))).toHaveLength(80);
  });
});

describe("telHref", () => {
  it("converts local numbers to international format", () => {
    expect(telHref("063 8390482")).toBe("tel:+381638390482");
    expect(telHref("011 27 58 773")).toBe("tel:+381112758773");
  });
});
