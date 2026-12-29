---
name: verify-pr
description: Verify a PatchGate pull request against the constitution, trust-boundary invariants, deterministic evaluator rules, and npm run verify gate. Use when preparing, reviewing, or auditing a PR in daichunghy/patchgate.
---

# PatchGate PR Verification

Follow [AGENTS.md](../../../AGENTS.md), [docs/PROJECT_CONSTITUTION.md](../../../docs/PROJECT_CONSTITUTION.md), and [docs/agent-verification-map.md](../../../docs/agent-verification-map.md).

## Checklist

1. **Authority & trust boundary**
   - Policy is read from `baseSha` only — never from the PR head branch.
   - Prose guidance (`AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `OWNERS`) stays `advisory` or `needs_confirmation`, never silently blocking.
   - No PR code checkout or execution inside a privileged `pull_request_target` workflow.
2. **Contract & determinism**
   - Strict TypeScript, zero `any` in `src/`.
   - Canonical JSON sorting, commit-bound evidence (`testedSha`), explicit fail-closed errors.
   - Never represent `human_review_required` as proof of human review, and never represent local tests or npm download counters as adoption evidence.
3. **Verification gate**
   - Run `npm run verify` from the repository root (covers `lint`, `typecheck`, fixture budgets, workflow pins/events, doc links, application dossier, agent contract, `npm audit`, unit/security/integration tests, build, Action bundle, consumer fixture, release candidate check, CLI smoke, and `verify:dist`).
   - Run `npm run check:application-dossier` when editing `docs/application/*`.
4. **Evidence report**
   - Record exact commit SHA, commands run, pass/fail counts, and any unverified external boundaries (live GitHub, external pilots, independent review).
