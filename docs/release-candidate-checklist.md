# PatchGate release-candidate checklist

**Current state (verified 2027-01-01):** the scoped npm prerelease
`@daichunghy/patchgate@0.1.0-beta.5` is public (dist-tags `beta` and `latest`),
and the repository has a public beta Action tag, `v0.1.0-beta.5`; no stable
`v0.1` release is claimed.

The publication and rollback procedure is documented separately in the [beta
release and rollback runbook](releases/beta-release-and-rollback.md). This
checklist is a prerequisite, not permission to publish.

## Local gate

Run from a clean checkout after building the CLI and Action bundle:

```bash
npm run verify
npm run check:release-candidate
```

The release-candidate check confirms that:

- `package.json` declares the authorized scoped package and an explicit beta version;
- root `action.yml`, the Action bundle and the CLI are present;
- `npm pack --dry-run` identifies the candidate version and contains the CLI,
  Action, runtime and public schemas, and example policy;
- the archive excludes compiled development tests, internal scripts, other
  documentation and `node_modules`.

Passing this command is a packaging precondition, not release authorization.

## Before a new public beta

A maintainer must separately verify and record:

1. merged root Action migration and successful public main-branch workflows;
2. public CodeQL and Security Audit runs;
3. immutable Action reference and clean consumer installation;
4. tested rollback to a known-good Action commit;
5. two consented non-blocking shadow installations;
6. support, security reporting and compatibility wording.

Do not create a `v0.1.0` release from local tests alone. Do not publish another beta or Action tag while any required evidence remains missing.
