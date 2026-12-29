# Codex for Open Source evidence index

**Status:** preparation only; this index does not claim eligibility or selection.
**Last reviewed:** 2026-12-29

This index separates public maintenance evidence from usage, adoption and pilot
evidence. The distinction matters because self-authored activity and raw npm
download counters (which include CI, bots, and mirrors) are not the same as
independent community use.

## Evidence map

| Signal | Current evidence (verified 2026-12-29) | What it supports | What it does not prove |
| --- | --- | --- | --- |
| Public open-source foundation | [Repository](https://github.com/daichunghy/patchgate), Apache-2.0 license, 100% community profile, protected `main`, public [`v0.1.0-beta.5` Action release](https://github.com/daichunghy/patchgate/releases/tag/v0.1.0-beta.5), and scoped npm [`@daichunghy/patchgate`](https://www.npmjs.com/package/@daichunghy/patchgate) | Public beta project | Adoption or selection |
| Active maintenance | Protected `main`, open PRs `#93`/`#92`/`#89` (drafts, 8/8 checks passing), Dependabot `#84` (7/7 passing), and [issues #4/#49/#88/#91](https://github.com/daichunghy/patchgate/issues) | Ongoing maintainer work and contribution routing | Independent review or merged external contributions |
| Cross-ecosystem maintainer track record | 99 merged PRs across 36 external repositories in the last 12 months (live GitHub API, excluding `daichunghy/*` and 2 PRs in `daichunghy-ben`; includes `microsoft/PyRIT`, `itchyny/gojq`, `pyrite-wiki/pyrite`, `neomjs/neo`, `taoqf/node-html-parser`, `facelessuser/pymdown-extensions`, `LotusInputMethod/fcitx5-lotus`) | Sustained, review-verified engineering across Python, TS/JS, Rust, and Go | PatchGate downstream usage |
| Technical quality | Deterministic fixtures, security tests, CodeQL, `npm audit`, passing PR checks, and `npm run verify` | Reproducible technical quality evidence | Default-branch production reliability |
| Live integration boundary | [G3 live smoke record](../reviews/2026-08-20-g3-live-smoke.md) reached PR head `5f9ccb5` with 24 bounded GET requests, built a schema-valid snapshot and receipt, and reported the actual missing approval/ownership/linkage evidence | Authenticated live read-only snapshot path and native branch-protection coverage | A released Action, external adoption, or a ready result on a PR that still lacks its required human gates |
| Package registry counts | `@daichunghy/patchgate`: 40 downloads, `@daichunghy/agentsmd`: 72 downloads, `opensheet-ai`: 76 downloads (npm API window `2026-11-28` to `2026-12-27`) | Packages are publicly resolvable and fetched | Human adoption (npm counts include bots, mirrors, and CI) |
| Usage and adoption | 1 GitHub star, 0 forks on `patchgate`; no verified downstream users, external pilots or independent maintainer endorsements | Open gap | Meaningful usage |

## Evidence rules

- A self-authored Discussion is a maintenance artifact, not an independent user.
- An outreach comment is a contact attempt, not a response or endorsement.
- An open issue is a contribution opportunity, not a completed contribution.
- A local test is local evidence, not live integration evidence.
- A pre-release tag or npm download counter is not a production release or proof of human adoption.
- External PR counts exclude all `daichunghy/*` repositories and `daichunghy-ben`.

## The next evidence that matters most

1. An independent maintainer review of the current `main` history and merging green PRs `#93`/`#92`/`#89`/`#84`.
2. One immutable public beta with a clean install and rollback path (`v0.1.0-beta.5` remains shadow-evidence scope only).
3. Three consented G2 usability sessions with raw task observations.
4. Two consented non-blocking shadow pilots in different public repositories.
5. At least one independent maintainer response, contribution or pilot change linked to a public issue, PR or consented report.

The application should remain preparation-only until these gaps are either
closed or explained honestly in the application.

The full gate-by-gate view is in the [constitution readiness matrix](constitution-readiness-matrix.md).
