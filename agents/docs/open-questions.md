# Open questions

Last updated: 2026-05-31

## Known answers

- Production currently serves the Vue frontend from `frontend`.
- React is the future frontend, but current Vue behavior should remain the
  business logic contract.
- There is a staging environment.
- Production access/deployment requires coordination with a separate company.
- Browser-level parity tests will use Playwright.
- Production releases are infrequent, so the likely deployment shape is one
  coordinated release candidate built from multiple small PRs.
- Mobile/PWA/offline behavior is release-critical because users may work on
  phones with poor or intermittent internet.
- CI is available, deployment is manual, and migration work should use a
  separate integration branch instead of going directly to `master`.
- Development can happen in the `w1stler` fork before opening the final upstream
  PR.

## Product

1. Is the requested distance field only for the add-drive form, or also for
   saved drives, admin, exports, and API responses?
2. Should `start_mileage == end_mileage` be valid?
3. Should distance display as `0 km` before both odometer values are entered, or
   should it remain empty until both values exist?
4. Which countries/locales are active in production today?
5. Who can approve the final user-facing label for each active language?
6. Which phone/browser combinations are most common among field users?

## Production

1. Who is the named production release contact at the separate company?
2. Who can execute a rollback?
3. What is the staging URL and can it have a dedicated smoke-test account?
4. How is production deployed today: CI, manual SSH, Docker Compose, Ansible, or
   another process?
5. How is staging deployed today?
6. Are database backups automatic before deploys?
7. Should the integration branch be named `release/react-migration-train`, or do
   maintainers prefer another naming convention?
8. Should the final production handoff deploy from a release candidate tag or
   from `master` after the final integration PR?
9. Confirm whether production handoff should deploy from a release candidate tag
   in the fork or only after merging the final upstream PR.

## Engineering

1. Should API responses expose a read-only `diff_mileage` or `distance` field?
2. Which test commands are mandatory for PR review?
3. Should React work be cherry-picked from `origin/react-revolution` or rebuilt
   in smaller fresh PRs?
4. Can we create a reliable local/staging test account and seeded data set for
   offline queued-drive tests?
5. How should we test PWA/service-worker update behavior before the release
   candidate?
