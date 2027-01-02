import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const startupDiagnostic = "PatchGate Action: GITHUB_EVENT_PATH is missing or does not exist.";
const verifyScript = fileURLToPath(new URL("../scripts/verify-dist.mjs", import.meta.url));

function runFixture(actionSource: string) {
  const root = mkdtempSync(join(tmpdir(), "patchgate-dist-test-"));
  try {
    const scripts = join(root, "scripts");
    const action = join(root, "dist", "action");
    const cli = join(root, "dist", "src");
    writeFileSync(join(root, "tsconfig.json"), "{}");
    mkdirSync(scripts, { recursive: true });
    mkdirSync(action, { recursive: true });
    mkdirSync(cli, { recursive: true });
    copyFileSync(verifyScript, join(scripts, "verify-dist.mjs"));
    writeFileSync(join(cli, "cli.js"), "");
    writeFileSync(join(action, "package.json"), '{"type":"module"}');
    writeFileSync(join(action, "index.js"), actionSource);
    const externalEvent = join(root, "event.json");
    writeFileSync(externalEvent, "{}");
    const osEnv = Object.fromEntries(Object.entries(process.env)
      .filter(([key]) => ["systemroot", "windir", "tmp", "temp", "tmpdir"].includes(key.toLowerCase())));
    return spawnSync(process.execPath, [join(scripts, "verify-dist.mjs")], {
      cwd: root,
      encoding: "utf8",
      timeout: 20_000,
      env: {
        ...osEnv,
        GITHUB_EVENT_PATH: externalEvent,
        GITHUB_EVENT_NAME: "pull_request",
        GITHUB_TOKEN: "synthetic-not-a-token",
        "INPUT_GITHUB-TOKEN": "synthetic-not-a-token",
        INPUT_GITHUB_TOKEN: "synthetic-not-a-token",
        GITHUB_OUTPUT: join(root, "outer-output.txt"),
        NODE_OPTIONS: "--no-warnings",
      },
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe("clean-room Action startup verification", () => {
  it("rejects an inert bundle that exits zero without running the Action", () => {
    const result = runFixture("process.exit(0);");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("did not pass the clean-room startup smoke test");
  });

  it("rejects exit two with an unrelated diagnostic mentioning GITHUB_EVENT_PATH", () => {
    const result = runFixture('console.error("Unrelated GITHUB_EVENT_PATH error"); process.exit(2);');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("did not pass the clean-room startup smoke test");
  });

  it("runs the real entrypoint layout with a missing event and isolated environment", () => {
    const result = runFixture(`
      import { existsSync } from "node:fs";
      import { basename, dirname } from "node:path";
      const entry = process.argv[1];
      const env = process.env;
      if (basename(dirname(entry)) !== "action" || basename(dirname(dirname(entry))) !== "dist") process.exit(3);
      if (env.GITHUB_ACTIONS !== "true" || !env.GITHUB_EVENT_PATH || existsSync(env.GITHUB_EVENT_PATH)) process.exit(4);
      if (["GITHUB_TOKEN", "INPUT_GITHUB-TOKEN", "INPUT_GITHUB_TOKEN", "GITHUB_OUTPUT", "GITHUB_EVENT_NAME", "NODE_OPTIONS"].some(key => key in env)) process.exit(5);
      console.error(${JSON.stringify(startupDiagnostic)});
      process.exit(2);
    `);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Action bundle starts in a clean room");
  });
});
