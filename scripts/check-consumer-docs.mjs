#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = fileURLToPath(new URL("..", import.meta.url));
const releaseDoc = readFileSync(
  join(root, "docs/releases/beta-release-and-rollback.md"),
  "utf8",
);
const releaseMatch = releaseDoc.match(
  /\[\`(v\d+\.\d+\.\d+(?:-[A-Za-z0-9.]+)?)\`\]\(https:\/\/github\.com\/daichunghy\/patchgate\/releases\/tag\/\1\)/,
);
const failures = [];

if (!releaseMatch) {
  failures.push(
    "release runbook must link the current public release using a self-consistent tag and URL",
  );
}

const currentTag = releaseMatch?.[1] ?? "";
const currentReleaseUrl = currentTag
  ? `https://github.com/daichunghy/patchgate/releases/tag/${currentTag}`
  : "";
// The README is intentionally release-agnostic. Release assertions belong in
// the focused consumer and release runbooks so the front page can stay useful
// between releases.
const surfaces = [
  "docs/github-action-usage.md",
  "docs/getting-started.md",
  "docs/releases/beta-release-and-rollback.md",
];

for (const relativePath of surfaces) {
  const text = readFileSync(join(root, relativePath), "utf8");
  if (currentTag && !text.includes(currentTag)) {
    failures.push(`${relativePath} must name ${currentTag}`);
  }
  if (currentReleaseUrl && !text.includes(currentReleaseUrl)) {
    failures.push(`${relativePath} must link the ${currentTag} release`);
  }
}

// The copy-paste README workflow must be able to create its advertised Check
// Run and read CI evidence. Parse the actual example, not prose or comments.
const readme = readFileSync(join(root, "README.md"), "utf8");
const shadowExamples = [...readme.matchAll(/^```yaml[ \t]*\r?\n([\s\S]*?)^```[ \t]*$/gm)]
  .map((match) => match[1])
  .filter((body) => body.includes("name: PatchGate shadow check"));
if (shadowExamples.length !== 1) {
  failures.push("README.md must contain one PatchGate shadow check workflow");
} else {
  try {
    const workflow = parse(shadowExamples[0]);
    const job = workflow?.jobs?.patchgate;
    const step = job?.steps?.find((entry) =>
      entry?.uses?.startsWith("daichunghy/patchgate@"),
    );
    const permissions = job?.permissions ?? workflow?.permissions;
    if (!/^daichunghy\/patchgate@[a-f0-9]{40}$/.test(step?.uses ?? "") ||
        job?.steps?.length !== 1 || step?.run !== undefined) {
      failures.push("README.md shadow check must run only the SHA-pinned PatchGate Action");
    }
    if (step?.with?.["create-check-run"] !== true || permissions?.checks !== "write") {
      failures.push("README.md shadow check must enable Check Runs with checks: write");
    }
    if (permissions?.actions !== "read") {
      failures.push("README.md shadow check must grant actions: read for workflow evidence");
    }
    if (permissions?.contents !== "read" || permissions?.["pull-requests"] !== "read") {
      failures.push("README.md shadow check must retain contents and pull-requests read permissions");
    }
    if (step?.with?.["fail-on"] !== "never") {
      failures.push("README.md shadow check must remain non-blocking");
    }
  } catch (error) {
    failures.push(`README.md shadow check YAML is invalid: ${error.message}`);
  }
}

const usage = readFileSync(join(root, "docs/github-action-usage.md"), "utf8");
const normalizedUsage = usage.replace(/\s+/g, " ");
if (currentTag && !normalizedUsage.includes(`uses: daichunghy/patchgate@${currentTag}`)) {
  failures.push(
    "docs/github-action-usage.md must pin the current public release in consumer examples",
  );
}
if (normalizedUsage.includes("beta.2 posts a Check Run")) {
  failures.push("docs/github-action-usage.md contains the stale beta.2 Check Run claim");
}
if (!normalizedUsage.includes("snapshot-rejection Check Runs are included in the public beta")) {
  failures.push(
    "docs/github-action-usage.md must describe snapshot-rejection Check Run behavior without a release-specific claim",
  );
}

if (failures.length > 0) {
  process.stderr.write(`consumer documentation check failed:\\n${failures.join("\\n")}\\n`);
  process.exit(1);
}

process.stdout.write(
  `consumer documentation check passed: ${surfaces.length} focused public surfaces follow the canonical release runbook\\n`,
);
