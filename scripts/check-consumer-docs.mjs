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

// Guard the actual copy/paste example independently of release-tag assertions.
const readme = readFileSync(join(root, "README.md"), "utf8");
const shadowSection = readme.split(/^## Try one real pull request in five minutes\s*$/m)[1]
  ?.split(/^## /m)[0];
const shadowYaml = shadowSection?.match(/```yaml\r?\n([\s\S]*?)\r?\n```/);
if (!shadowYaml) {
  failures.push("README.md must contain the five-minute shadow workflow");
} else {
  try {
    const workflow = parse(shadowYaml[1]);
    const expectedPermissions = {
      contents: "read",
      "pull-requests": "read",
      checks: "write",
      actions: "read",
    };
    const permissions = workflow?.permissions;
    if (!permissions || Object.keys(permissions).length !== Object.keys(expectedPermissions).length
        || Object.entries(expectedPermissions).some(([key, value]) => permissions[key] !== value)) {
      failures.push("README.md shadow workflow must grant exactly the documented metadata and Check Run permissions");
    }
    const jobs = workflow?.jobs;
    const steps = jobs?.patchgate?.steps;
    if (!workflow?.on?.pull_request_target
        || Object.keys(workflow.on).length !== 1
        || !jobs || Object.keys(jobs).length !== 1
        || !Array.isArray(steps) || steps.length !== 1
        || jobs.patchgate.permissions !== undefined
        || !/^daichunghy\/patchgate@[a-f0-9]{40}$/.test(steps[0]?.uses ?? "")
        || steps[0]?.run !== undefined
        || steps[0]?.with?.["fail-on"] !== "never"
        || steps[0]?.with?.["create-check-run"] !== true) {
      failures.push("README.md shadow workflow must run only the immutable PatchGate Action in non-blocking mode");
    }
  } catch (error) {
    failures.push("README.md shadow workflow is not valid YAML: " + String(error));
  }
}

if (failures.length > 0) {
  process.stderr.write(`consumer documentation check failed:\\n${failures.join("\\n")}\\n`);
  process.exit(1);
}

process.stdout.write(
  `consumer documentation check passed: ${surfaces.length} focused public surfaces follow the canonical release runbook; README shadow workflow is consistent\\n`,
);
