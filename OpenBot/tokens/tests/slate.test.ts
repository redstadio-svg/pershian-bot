import { describe, expect, test } from "bun:test";
import { scheme } from "../src/scheme";

/** [lightness, chroma, hue] of an oklch() value. */
function lch(value: string): [number, number, number] {
  const m = value.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/);
  if (!m) throw new Error(`not oklch: ${value}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

describe("Persian Bot's warm neutral and jewel accents", () => {
  test("light surfaces use a quiet parchment hue", () => {
    for (const token of [
      "background",
      "card",
      "popover",
      "muted",
      "sidebar",
    ] as const) {
      const [, c, h] = lch(scheme.light[token]);
      expect(c).toBeLessThan(0.05);
      expect(h).toBeGreaterThan(60);
      expect(h).toBeLessThan(100);
    }
  });

  test("dark surfaces stay obsidian while text stays warm", () => {
    for (const token of [
      "background",
      "card",
      "popover",
      "muted",
      "sidebar",
    ] as const) {
      const [, c, h] = lch(scheme.dark[token]);
      expect(c).toBeLessThan(0.05);
      expect(h).toBeGreaterThan(245);
      expect(h).toBeLessThan(270);
    }
    for (const token of [
      "foreground",
      "card-foreground",
      "popover-foreground",
      "muted-foreground",
    ] as const) {
      const [, , h] = lch(scheme.dark[token]);
      expect(h).toBeGreaterThan(60);
      expect(h).toBeLessThan(100);
    }
  });

  test("the brand accents remain gold and turquoise", () => {
    for (const mode of ["light", "dark"] as const) {
      for (const token of [
        "ring",
        "sidebar-ring",
        "empty-pattern-color",
      ] as const) {
        const [, c, h] = lch(scheme[mode][token]);
        expect(c).toBeGreaterThan(0.08);
        expect(h).toBeGreaterThan(165);
        expect(h).toBeLessThan(205);
      }
      const [, , accentHue] = lch(scheme[mode]["sidebar-accent"]);
      if (mode === "light") {
        expect(accentHue).toBeGreaterThan(165);
        expect(accentHue).toBeLessThan(205);
      } else {
        expect(accentHue).toBeGreaterThan(65);
        expect(accentHue).toBeLessThan(95);
      }
    }
  });
});
