# Release cadence strategy

Last updated: 2026-05-31

## Context

This project does not release often. A production release may realistically be
one larger coordinated cutover rather than daily, weekly, or monthly deploys.

Users may be on mobile phones in countries with poor or intermittent internet,
and the app explicitly supports offline submission and later synchronization.

That changes deployment planning, but it should not change how we review work.

## Decision

Use many small PRs to build one release train on a separate integration branch.

Production can still receive one major release, but that release should be made
from reviewed, tested, reversible pieces rather than one huge unreviewed PR.

Suggested integration branch:

```text
release/react-migration-train
```

When working from the fork, keep this branch in `origin` first and only open an
upstream PR when the train is ready for broader review or release acceptance.

## Why

Small PRs give us:

- Clear review scope.
- Earlier feedback from maintainers.
- Easier regression tracking.
- A useful commit history for rollback or diagnosis.
- Playwright evidence for each behavior area.

A single production release gives us:

- One coordinated handoff with the production operator.
- One staging validation window.
- One user communication event.
- Less operational churn for a project that rarely deploys.

These goals fit together.

## Suggested flow

1. Merge docs and planning PRs.
2. Confirm `upstream` points to CodeForPoznan and `origin` points to the fork.
3. Create `release/react-migration-train` from current upstream `master` and
   push it to the fork.
4. Merge the Playwright contract harness into the integration branch.
5. Merge React parity work in small PRs, keeping Vue as the production contract.
6. Merge backend/API changes only when needed and keep them backward-compatible.
7. Merge package updates after Playwright can detect behavior regressions.
8. Create a release candidate branch or tag from the integration branch.
9. Deploy the release candidate to staging.
10. Run Playwright smoke tests and manual acceptance checks on staging.
11. Fix release candidate issues with small PRs or targeted release-branch fixes.
12. Open final PR from the integration branch to upstream `master`.
13. Coordinate one manual production deployment with rollback instructions.

## Main branch policy

Keep `master` as the production baseline until release acceptance.

Use `release/react-migration-train` for reviewed migration work. CI should run
for every PR into that branch. Manual deployment should happen only from an
accepted release candidate or from `master` after the final merge.

When using the fork, use fork PRs for day-to-day review and CI. Keep upstream
quiet until the integration branch is ready for final review.

If React work is merged before it is production-ready, it must not force the
production deployment to serve React. The production artifact should continue to
serve Vue until the release candidate intentionally switches frontend entrypoint.

Possible mechanisms:

- Keep Vue and React as separate build artifacts.
- Keep deployment configuration pointed at Vue until cutover.
- Use `release/react-migration-train` plus a release candidate tag/branch to
  compose the final production artifact.

Do not remove Vue until React has passed the agreed contract suite and staging
smoke tests.

## Release candidate policy

The release candidate is allowed to be bigger than individual PRs, but it should
be composed from the reviewed integration branch.

It should contain:

- All accepted small PRs.
- Final deployment configuration.
- Migration plan, if any migrations are needed.
- Rollback plan.
- Staging test evidence.

It should not contain:

- Unreviewed feature work.
- Opportunistic package updates.
- Formatting churn.
- Behavior changes that bypass Playwright contract tests.

## Data migration posture

Avoid data migrations for the distance feature unless there is a real need to
store distance separately.

For `distance = end_mileage - start_mileage`, prefer computed values because:

- Existing drive rows already have both source values.
- Corrections to odometer values automatically update the computed result.
- There is no consistency risk between stored distance and source mileage.

If a future requirement needs stored/reporting fields, use a separate migration
PR with:

- Backfill strategy.
- Reversible migration or explicit rollback note.
- Staging backup/restore confirmation.
- API compatibility tests.

## Production release gate

Before production cutover:

- Vue contract tests pass against the current production-like behavior.
- React parity tests pass for release-critical workflows.
- Mobile Playwright smoke tests pass.
- Offline/queued submission behavior is validated for the release-critical
  drive flow.
- PWA/cache refresh behavior is checked or explicitly risk-accepted.
- Staging smoke tests pass on the release candidate.
- The production operator and rollback owner are named.
- Backup status is known.
- Users/support know what changed.
- Final PR from `release/react-migration-train` to `master` is reviewed, or the
  exact release candidate tag is approved for manual deployment.
