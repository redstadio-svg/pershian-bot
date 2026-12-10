import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { appConfig } from "@/lib/generated/application-config";

const root = join(import.meta.dir, "../..");

describe("Persian Bot product identity", () => {
  test("default tenant package carries the public product name without changing its tenant id", () => {
    expect(appConfig.brand).toEqual({
      tenantId: "openbot",
      productName: "Persian Bot",
    });
  });

  test("the original vector mark and PWA metadata are present", () => {
    const mark = readFileSync(
      join(root, "app/public/persian-bot-mark.svg"),
      "utf8",
    );
    const manifest = JSON.parse(
      readFileSync(join(root, "app/public/manifest.webmanifest"), "utf8"),
    ) as { name: string; short_name: string; icons: { src: string }[] };
    expect(mark).toContain('viewBox="0 0 64 64"');
    expect(mark).toContain("linearGradient");
    expect(manifest.name).toBe("Persian Bot");
    expect(manifest.short_name).toBe("Persian Bot");
    expect(manifest.icons.map(({ src }) => src)).toContain("/icon-512.png");
  });

  test("HTML metadata names the product and slogan", () => {
    const html = readFileSync(join(root, "app/index.html"), "utf8");
    expect(html).toContain("Persian Bot — The Intelligence of an Empire");
    expect(html).toContain('content="Persian Bot"');
  });
});
