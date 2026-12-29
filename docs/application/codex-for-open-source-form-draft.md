# Codex for Open Source form draft

**Status:** ready for applicant completion; not submitted and not an approval claim
**Last reviewed:** 2026-12-29
**Official form:** https://openai.com/form/codex-for-oss/

This is a copy-ready draft for the current OpenAI form. The form asks for the
applicant's ChatGPT email, public GitHub identity, maintainer role, public
repository URL, OpenAI Organization ID, a qualification statement and a
description of API-credit use. The qualification and credit-use fields have a
500-character limit; `npm run check:application-dossier` verifies them.

## Applicant fields to complete manually

```text
Applicant name: [FILL BEFORE SUBMISSION]
ChatGPT account email: [FILL BEFORE SUBMISSION]
Public GitHub username: daichunghy
Public repository URL: https://github.com/daichunghy/patchgate
Role: [CONFIRM PRIMARY OR CORE MAINTAINER]
Interest: [CONFIRM CODEX SECURITY, API CREDITS, OR BOTH]
OpenAI Organization ID: [FILL BEFORE SUBMISSION]
```

## Copy-ready form answers

### Why does this repository qualify? (maximum 500 characters)

```text
PatchGate is an Apache-2.0 PR review-readiness gate emitting deterministic, commit-bound receipts from trusted base policy. Public v0.1.0-beta.5 Action, scoped npm package (@daichunghy/patchgate, 40 downloads/30d incl. bots/CI), SECURITY.md, CodeQL, protected main. 1 star, 0 forks, no external pilots yet (2026-12-29). Applying on ecosystem importance and sustained OSS maintenance, not broad adoption.
```

### How will you use API credits for your project? (maximum 500 characters)

```text
API credits would support bounded issue triage, deterministic regression-fixture drafting, pull-request review preparation, authorized security-finding triage, and release/rollback checklists. Outputs would be tied to public issues, tests, PRs or release artifacts. The evaluator would remain deterministic; maintainers would approve code, security disclosure, pilots and releases; prompts would exclude secrets and private repository data.
```

### Anything else we should know? (maximum 500 characters)

```text
I also maintain @daichunghy/agentsmd (MIT, 72 dl/30d) and opensheet-ai (Apache-2.0, 76 dl/30d), and have 99 merged PRs across 36 external repos in the last 12 months (incl. PyRIT, gojq, pyrite, neo, node-html-parser, pymdown-extensions). PatchGate does not detect AI authorship or replace human approval. No external pilots yet; all own-repo stats verified 2026-12-29.
```

## Evidence snapshot for the application

| Signal | Verified state on 2026-12-29 | Evidence boundary |
| --- | --- | --- |
| Repository visibility | `daichunghy/patchgate` is public, Apache-2.0, default branch `main`, 100% community health | Public foundation, not adoption |
| Default branch | Protected `main` with six required CI checks and one approving review; open PRs `#93`/`#92`/`#89` (drafts, 8/8 passing) and Dependabot `#84` (7/7 passing) | Active maintenance; administrator merges lack independent approving review |
| Release & package | Tag [`v0.1.0-beta.5`](https://github.com/daichunghy/patchgate/releases/tag/v0.1.0-beta.5); scoped npm [`@daichunghy/patchgate`](https://www.npmjs.com/package/@daichunghy/patchgate) (40 downloads 2026-11-28 to 2026-12-27) | Shadow-evidence pre-release; npm counters include bots/CI/mirrors, not human adoption |
| Maintainer OSS track record | 99 merged PRs in 36 external repos in the last 12 months (excluding own accounts and `daichunghy-ben`; live GitHub API 2026-12-29) | Credible maintenance/review activity across ecosystems, not PatchGate adoption |
| Related maintained repos | [`@daichunghy/agentsmd`](https://github.com/daichunghy/agentsmd) (MIT, 1★, 2 forks, 72 dl/30d), [`opensheet-ai`](https://github.com/daichunghy/opensheet-ai) (Apache-2.0, 1★, 76 dl/30d) | Active portfolio; npm downloads include automated traffic |
| Usage signals | 1 GitHub star, 0 forks on `patchgate`; no verified downstream users or external pilots | Do not claim broad adoption |
| Pilot/release | Shadow-installation no-go decision recorded in the beta.5 release record; no completed external pilot | Required evidence for any `v0.1` claim remains open |

## Five-day completion checklist

- [ ] Fill applicant name, ChatGPT email and OpenAI Organization ID.
- [ ] Confirm primary/core maintainer role and public GitHub profile visibility.
- [ ] Record any real external reply, pilot consent or contribution; do not
      substitute self-authored activity.
- [ ] Re-run the live metrics check immediately before submitting.
- [ ] Submit manually through the official form and retain the confirmation.

Selection is not guaranteed. The project should be described as a public,
security-conscious pre-release project with a concrete ecosystem problem and an
active maintainer track record, not as widely used software.
