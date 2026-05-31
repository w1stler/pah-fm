# React revolution rollout plan

Last updated: 2026-05-31

## Context

- Production currently serves the Vue frontend from `frontend`.
- React is still the intended direction, but it should match current Vue
  behavior rather than redefining product behavior.
- There is a staging environment available for validation.
- Production is operated with a separate company involved, so production deploys
  need coordination even though access is available through the maintainer.
- Releases are infrequent; the likely production shape is one coordinated
  release train rather than continuous deployment.
- CI exists, deployment is manual, and migration work should collect on a
  separate integration branch rather than directly on `master`.
- The app is used in multiple countries, so rollout risk includes language,
  connectivity, local data, and deployment timing.
- Users may be on mobile phones with poor or intermittent internet; mobile,
  PWA, and offline sync behavior are release-critical.
- `origin/react-revolution` is a large branch, not a safe single PR candidate.
- The client request is small: show the automatically calculated trip distance
  as `end_mileage - start_mileage`.
- Current `master` already has related behavior in the Vue form and backend:
  - `frontend/src/views/DriveFormView.vue` computes and displays distance.
  - `backend/fleet_management/models.py` has `Drive.diff_mileage`.
  - `backend/fleet_management/tests/test_drives.py` tests `diff_mileage`.
- The React branch also has a calculated distance display in
  `frontend-react/src/views/Drive/components/DriveForm/index.jsx`.

## Release principle

Treat this as a production-risk reduction program, not as a rewrite launch.
Every PR should either improve confidence, preserve parity, or deliver one
small part of the requested feature.

Production may still receive one larger release. The safety mechanism is to
build that release from many small reviewed PRs, then validate the combined
release candidate on staging.

Use `release/react-migration-train` as the integration branch for those PRs.
Keep `master` as the production baseline until the release candidate is
accepted.

## Proposed PR sequence

### PR 0 - Agent sanity check

Status: in progress on `codex/agent-sanity-check`.

Purpose:

- Add planning docs under `agents/docs`.
- Record assumptions, risks, and questions before touching runtime behavior.
- Give reviewers a tiny first PR to agree on process.

Validation:

- Docs only.
- Confirm no app code is changed.

### PR 1 - Baseline production and deployment inventory

Purpose:

- Document that production currently runs the Vue frontend.
- Create or document `release/react-migration-train` as the integration branch.
- Document build and deploy paths from `Makefile`, Dockerfiles, Compose, and any
  CI/deploy files.
- Record required local commands for backend, Vue frontend, React frontend, and
  browser smoke tests.
- Record staging and production deployment/rollback owners.

Expected output:

- A concise `agents/docs/production-baseline.md`.
- No runtime behavior changes.

Validation:

- `git diff` is docs only.
- Local commands are either verified or marked blocked with reason.
- CI expectations for PRs into `release/react-migration-train` are documented.

### PR 2 - E2E contract harness

Purpose:

- Add browser-level scenarios that capture current Vue production behavior.
- Run the same scenario set against React as parity tests.
- Make the tests useful before changing business logic or package versions.

Recommended tool:

- Playwright.
- See [E2E parity scenarios](e2e-parity-scenarios.md).

Initial scenario scope:

- Login as a driver.
- Open the add-drive form.
- Verify current mileage/distance behavior from Vue:
  - empty/default state,
  - positive distance,
  - end lower than start,
  - end equal to start,
  - submit validation.
- Run the core flow on a mobile viewport.
- Cover offline queue/sync before React production cutover.
- Keep selectors resilient and user-facing where possible.

Candidate checks:

- Backend: `make test-backend` or direct Django test command.
- Vue: `npm test` in `frontend`.
- React: `yarn test` or a focused non-watch command in `frontend-react`.
- Build checks for the frontend that production actually uses.
- E2E: local Vue contract run, then staging Vue smoke run.
- E2E: mobile viewport smoke run.

Validation:

- PR includes test command evidence.
- React failures are allowed only if marked as expected parity gaps.
- No business behavior changes are made in this PR.
- Mobile traces/screenshots are available for failing UI cases.

### PR 3 - Test harness and local run sanity

Purpose:

- Make it easy to run the minimum useful tests before feature PRs.
- Prefer documenting existing commands first.
- Only change scripts when current commands are broken and the fix is small.

Validation:

- CI or local test evidence added to the PR description.

### PR 4 - Backend read-only distance field

Purpose:

- Decide whether API responses should expose a read-only distance value.
- If yes, expose it without a database migration, using existing computed
  behavior from `Drive.diff_mileage`.

Why this may be useful:

- Backend becomes the source of truth for saved drives and exports.
- Admin/API consumers can rely on the same calculation.
- It avoids clients inventing separate names and rules.

Possible implementation:

- Add read-only serializer field, probably `diff_mileage` unless product wants
  a user-facing name such as `distance`.
- Add backend tests for list/create response payloads.

Validation:

- Existing drive create tests still pass.
- New tests prove the field equals `end_mileage - start_mileage`.
- Confirm no migration is generated.

### PR 5 - Vue production UI hardening

Purpose:

- Keep current Vue behavior unchanged unless a product decision explicitly says
  otherwise.
- Current Vue form already displays distance, so this PR may be a translation,
  styling, test, or label clarity PR rather than new logic.

Candidate changes:

- Ensure the field is visibly placed after both mileage inputs.
- Ensure negative or incomplete mileage states display a safe value.
- Add focused test coverage if practical.
- Confirm translations for active countries.

Validation:

- Manual browser check for add-drive form.
- Unit test if the current Vue test setup can run reliably.
- E2E contract scenarios still pass on Vue.

### PR 6 - React parity UI

Purpose:

- Keep React behavior aligned with production Vue behavior.
- The React branch already computes `traveledDistance`, so this should focus on
  parity, validation, naming, and tests.

Candidate changes:

- Extract calculation helper if useful.
- Add React form test for distance updates when start/end mileage changes.
- Keep UI copy source strings stable for Transifex.

Validation:

- React test for calculated display.
- React build or lint if dependency state allows it.
- E2E parity scenarios pass, or known gaps are documented before fixing.

### PR 7 - Cross-client compatibility

Purpose:

- Ensure old frontend, new frontend, and backend can coexist during rollout.

Checks:

- Old clients can create drives without a new submitted distance field.
- New clients can create drives without relying on backend accepting a writable
  distance field.
- API response additions are read-only and backward-compatible.
- Offline/persisted drive payloads do not become incompatible.
- PWA/cache behavior does not strand mobile users on an unusable old client.

Validation:

- Manual or automated create-drive flow with payload before and after the
  feature change.
- Offline queued-drive smoke test on mobile viewport before React cutover.

### PR 8 - Release candidate and deployment runbook

Purpose:

- Prepare a low-drama rollout.
- Compose the already-reviewed work into one production release candidate if
  the project is not doing frequent releases.

Runbook should include:

- Exact commit or image tag.
- Backup and rollback owner.
- Smoke test account and flow.
- Countries/languages checked.
- Mobile/offline smoke checks.
- PWA/cache refresh guidance.
- What support should ask users to verify.
- Rollback criteria.

Validation:

- Someone with production access confirms the runbook is executable.
- Staging validation is completed before production handoff.
- The release candidate contains reviewed PRs, not fresh unreviewed feature
  work.
- Final path from `release/react-migration-train` to `master` or release tag is
  documented.

## Review rhythm

- Keep PRs small enough to review in one sitting.
- Prefer docs and tests before behavior changes.
- Add screenshots for UI PRs.
- Include command output summaries in PR descriptions.
- Avoid schema migrations unless the product need clearly requires stored data.
- Vue behavior is the contract until a product owner approves a change.

## Current recommendation

Do not release `origin/react-revolution` as one branch. Use it as source
material, then lift small, tested changes into reviewable branches. Add E2E
contract tests before package updates or React parity fixes so we can see when
behavior changes.

See [React branch strategy](react-revolution-branch-strategy.md) for how to
handle the unmerged branch while new work continues.

See [Release cadence strategy](release-cadence-strategy.md) for how small PRs
can still lead to one coordinated production release.
