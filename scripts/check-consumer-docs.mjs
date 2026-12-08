#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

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


const readme = readFileSync(join(root, "README.md"), "utf8");
const shadowExample = readme.match(/\x60\x60\x60yaml\r?\nname: PatchGate shadow check\r?\n([\s\S]*?)\r?\n\x60\x60\x60/)?.[1];
if (!shadowExample) {
  failures.push("README.md must contain the copyable shadow workflow");
} else {
  const permissions = shadowExample.match(/^permissions:\r?\n((?:  [^\r\n]+\r?\n)+)/m)?.[1] ?? "";
  for (const permission of ["checks: write", "actions: read", "contents: read", "pull-requests: read"]) {
    if (!permissions.split(/\r?\n/).includes("  " + permission)) {
      failures.push("README shadow workflow must declare " + permission);
    }
  }
  if (!/^\s+fail-on: never\s*$/m.test(shadowExample) ||
      !/^\s+create-check-run: true\s*$/m.test(shadowExample) ||
      !/^\s*- uses: daichunghy\/patchgate@[a-f0-9]{40}\s*$/m.test(shadowExample) ||
      /uses:\s*actions\/checkout@/.test(shadowExample)) {
    failures.push("README shadow workflow must pin PatchGate, remain non-blocking, create a check, and avoid checkout");
  }
}

if (failures.length > 0) {
  process.stderr.write(`consumer documentation check failed:\\n${failures.join("\\n")}\\n`);
  process.exit(1);
}

process.stdout.write(
  `consumer documentation check passed: ${surfaces.length} focused public surfaces follow the canonical release runbook\\n`,
);
