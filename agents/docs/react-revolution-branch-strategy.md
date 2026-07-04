# React revolution branch strategy

Last updated: 2026-07-02

## Current branch decision

The current local integration branch for the final candidate is:

```text
release/react-revolution-final
```

This replaces the earlier preference for many review branches during local
preparation. The previous `release/react-migration-train` remains useful as
history and source context, but the current goal is one branch containing the
React migration, Playwright E2E harness, package modernization, and final
React-only release shape.

`upstream/react-revolution` is already contained in the local train history, so
the remaining work is not a simple branch merge. The remaining work is to make
the final branch buildable, modernized, React-only where appropriate, and
validated against the Vue production contract.

## Decision

Do not merge `origin/react-revolution` directly.

Use it as a reference branch and source of patches.

Keep `master` as the production baseline. Since deployment is manual and CI is
available, create a separate integration branch for the migration train and
target small PRs there.

Work can happen freely in a fork first. Use `upstream` for the CodeForPoznan
repository and `origin` for the `w1stler` fork.

Suggested integration branch:

```text
release/react-migration-train
```

Suggested remote convention:

```text
upstream -> git@github.com:CodeForPoznan/pah-fm.git
origin   -> git@github.com:w1stler/pah-fm.git
```

## Branch types

### Review branches

Purpose:

- Create small PRs that can be reviewed, tested, and reverted independently.

Rules:

- Branch from `release/react-migration-train` after it is created from current
  `master`.
- Target PRs at `release/react-migration-train`, not `master`, while the React
  migration is in progress.
- Keep each PR scoped to one concern.
- Include Playwright or unit-test evidence where relevant.
- Do not mix React migration work with deploy, backend, package, or formatting
  changes unless the coupling is unavoidable.
- Keep CI required on every PR into the integration branch.
- In the fork, open PRs from feature branches into the fork's
  `release/react-migration-train`.
- Open an upstream PR only when the train is ready or when maintainers want a
  checkpoint review from upstream.

Examples:

```text
codex/playwright-contract-harness
codex/production-baseline-docs
codex/react-add-drive-parity
codex/react-login-parity
codex/vue-distance-contract-test
```

### Lab branches or worktrees

Purpose:

- Run and inspect `origin/react-revolution` without treating it as a release
  candidate.

Rules:

- May start from `origin/react-revolution`.
- May be messy, rebased, deleted, or recreated.
- Should not become a PR unless it is split first.
- Use Playwright results to identify parity gaps against Vue.

Example:

```text
codex/react-revolution-lab
```

## Recommended workflow

1. Merge the docs-only sanity-check PR.
2. Confirm `upstream` points to CodeForPoznan and `origin` points to the fork.
3. Create `release/react-migration-train` from current upstream `master` and
   push it to the fork.
4. Add a Playwright contract harness through a small PR into the integration
   branch.
5. Run the first scenarios against Vue locally and staging.
6. Run the same scenarios against React from the integration branch and from a
   `react-revolution` lab checkout.
7. Record React failures as parity gaps.
8. Port one React feature at a time into fresh review branches targeting the
   integration branch.
9. After each port, run the Playwright contract tests against Vue and React.
10. Only when React passes the agreed contract should it be considered for a
   staged rollout.
11. Compose accepted PRs into a release candidate for one coordinated production
   release if frequent deploys are not realistic.
12. Open a final PR from the integration branch to `master` only after staging
    validates the release candidate.

## How to use `origin/react-revolution`

Allowed:

- Read diffs and commits.
- Copy small implementation ideas.
- Cherry-pick a commit only when it is already narrowly scoped and clean.
- Reimplement the behavior manually when the original commit mixes concerns.
- Use old Behave scenarios as product clues.

Avoid:

- Merging the branch wholesale.
- Opening the branch as one PR.
- Treating React behavior as correct when it disagrees with Vue.
- Pulling deploy/CI/backend dependency changes into UI parity PRs.

## Suggested extraction order

1. React app boot and routing sanity.
2. Login parity.
3. Sidebar/navigation parity.
4. Add-drive form parity, including distance display and mileage validation.
5. Drive verification parity.
6. Offline/persisted submission parity.
7. Package updates only after the contract suite can detect regressions.
8. Deployment and CI changes after runtime behavior is stable.

## Review checklist for extracted work

```text
Source from react-revolution:
Reason for extracting:
Behavior contract:
Expected Vue result:
React result before change:
React result after change:
Automated checks:
Manual checks:
Known gaps:
Rollback:
```

## Staging use

Staging should validate release candidates, not replace local contract testing.

Use staging for:

- Smoke tests with production-like deployment.
- Confirmation that build artifacts and environment variables are correct.
- Final handoff evidence before production coordination.

Do not use staging as the first place to discover basic React/Vue parity gaps.

## Infrequent production releases

Small PRs do not require small production releases.

If the project releases rarely, merge reviewed work in manageable pieces, then
compose a release candidate when enough work is ready. The production cutover
can still be one larger event, but it should be made from changes that were
already reviewed and tested separately.

Because deployment is manual and there is no continuous deployment from
`master`, `release/react-migration-train` can collect reviewed work without
forcing production to change. `master` should remain the clear production
baseline until the final release candidate is accepted.

Working in a fork makes this even safer: fork PRs can iterate heavily without
creating noise in upstream, while CI still validates each reviewable step.
