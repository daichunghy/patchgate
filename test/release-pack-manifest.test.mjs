import { describe, expect, it } from "vitest";
import { validatePackManifest } from "../scripts/release-pack-manifest.mjs";

const pkg = { name: "@daichunghy/patchgate", version: "0.1.0-beta.5" };
const paths = [
  "package.json", "README.md", "LICENSE", "action.yml", "dist/action/index.js",
  "dist/src/cli.js", "docs/patchgate.example.yml",
  ...["patchgate-policy", "evaluation-input", "contribution-receipt"].flatMap((name) =>
    [`dist/schemas/${name}.schema.json`, `schemas/${name}.schema.json`]),
];
const entry = { ...pkg, files: paths.map((path) => ({ path })) };
describe("release pack manifest", () => {
  it.each([[entry], { [pkg.name]: entry }])("accepts a complete npm pack manifest", (manifest) => {
    expect(validatePackManifest(manifest, pkg)).toEqual([]);
  });
  it.each([
    [{ ...entry, version: "0.1.0-beta.4" }],
    [{ ...entry, name: "another-package" }],
    [entry, entry],
    { "another-package": entry },
    null,
  ])("rejects a different or ambiguous package identity", (manifest) => {
    expect(validatePackManifest(manifest, pkg)).toEqual([
      "npm pack output must identify exactly the candidate package and version",
    ]);
  });
  it("requires the runtime schema copies as well as the public schemas", () => {
    const missing = "dist/schemas/contribution-receipt.schema.json";
    expect(validatePackManifest([{ ...entry, files: entry.files.filter((f) => f.path !== missing) }], pkg))
      .toContain(`npm pack output is missing ${missing}`);
  });
  it.each(["dist/test/evaluator.test.js", "dist/scripts/live-smoke-harness.js",
    "docs/application/dossier.md", "dist/src/node_modules/dependency.js", "dist/src/../test/foo.js"])(
    "rejects unexpected file %s",
    (extra) => expect(validatePackManifest([{ ...entry, files: [...entry.files, { path: extra }] }], pkg))
      .toContain(`npm pack output contains unexpected file: ${extra}`),
  );
  it("rejects duplicate and malformed paths", () => {
    expect(validatePackManifest([{ ...entry, files: [...entry.files, entry.files[0]] }], pkg))
      .toContain("npm pack output contains duplicate file paths");
    expect(validatePackManifest([{ ...entry, files: [null] }], pkg))
      .toEqual(["npm pack output has no valid file manifest"]);
  });
});
