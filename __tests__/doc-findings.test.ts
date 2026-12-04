/**
 * Regressions for the issues found while writing the agent docs
 * (sinwan-agent/bun-plugin-sinwan/plugin-doc-findings.md).
 */
import { describe, expect, it } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

describe("1. option docs", () => {
  it("type comments and README state the real defaults", () => {
    const source = readFileSync(join(ROOT, "src/index.ts"), "utf8");
    expect(source).toContain("binding descriptors (default: false)");
    expect(source).not.toContain("Warn when template hoisting is skipped");
    const readme = readFileSync(join(ROOT, "README.md"), "utf8");
    expect(readme).not.toContain("Warn when");
    expect(readme).toMatch(/\| `cache`\s+\| `boolean \\\| SinwanCacheOptions` \| `true`/);
  });
});

describe("2. the binary is named after the package", () => {
  it("declares bun-plugin-sinwan, not sinwan", () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    expect(pkg.bin).toEqual({ "bun-plugin-sinwan": "./dist/cli.js" });
  });

  it("runs the analyzer", () => {
    const dir = mkdtempSync(join(tmpdir(), "bun-plugin-cli-"));
    writeFileSync(join(dir, "Badge.tsx"), `export function Badge(props: { label: string }) { return <b>{props.label}</b>; }`);
    const run = Bun.spawnSync(["bun", join(ROOT, "src/cli.ts"), "analyze", dir, join(dir, "props.json")]);
    expect(run.exitCode).toBe(0);
    expect(Object.keys(JSON.parse(readFileSync(join(dir, "props.json"), "utf8"))).length).toBeGreaterThan(0);
  });
});
