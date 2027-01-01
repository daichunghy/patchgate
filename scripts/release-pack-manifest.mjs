// npm 10/11 emit an array; npm 12 emits an object keyed by package name.
// A release gate must check the actual package identity and its exact surface.
export function validatePackManifest(manifest, packageJson) {
  const failures = [];
  const entries = Array.isArray(manifest)
    ? manifest
    : manifest && typeof manifest === "object"
      ? Object.values(manifest)
      : [];
  const entry = entries.length === 1 ? entries[0] : undefined;
  if (!entry || entry.name !== packageJson.name || entry.version !== packageJson.version ||
      (!Array.isArray(manifest) && !Object.hasOwn(manifest, packageJson.name))) {
    return ["npm pack output must identify exactly the candidate package and version"];
  }
  if (!Array.isArray(entry.files) || entry.files.some((file) => typeof file?.path !== "string" || file.path.length === 0)) {
    return ["npm pack output has no valid file manifest"];
  }
  const paths = entry.files.map((file) => file.path);
  const files = new Set(paths);
  if (paths.length !== files.size) failures.push("npm pack output contains duplicate file paths");
  const expected = [
    "package.json", "README.md", "LICENSE", "action.yml",
    "dist/action/index.js", "dist/src/cli.js", "docs/patchgate.example.yml",
    ...["patchgate-policy", "evaluation-input", "contribution-receipt"].flatMap((name) =>
      [`dist/schemas/${name}.schema.json`, `schemas/${name}.schema.json`]),
  ];
  for (const file of expected) if (!files.has(file)) failures.push(`npm pack output is missing ${file}`);
  for (const file of files) {
    // Only production runtime, schemas, and explicit public root files belong in the tarball.
    const allowed = expected.includes(file) || /^dist\/(?:src|action)\//.test(file);
    if (!allowed || file.split("/").some((component) => component === "node_modules" || component === ".." || component === "." || component === "")) {
      failures.push(`npm pack output contains unexpected file: ${file}`);
    }
  }
  return failures;
}
