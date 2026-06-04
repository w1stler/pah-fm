# React parity gap audit

Last updated: 2026-05-31

## Scope

This audit compares the current Vue production contract with the React frontend
currently present in this repo and the historical `upstream/react-revolution`
branch.

Vue remains the behavior contract.

## Summary

React is useful as the future direction, but it is not ready to replace Vue
until the local release train is exercised against real browsers and staging.
The risky gaps are not visual polish; they are workflow and field-operation
behavior:

- login routing and route protection,
- add-drive mileage validation parity,
- verification/signature parity,
- offline queued submission and sync,
- mobile/PWA update behavior.

On the local `release/react-migration-train` branch, the first React parity
slices now cover login routing, add-drive distance validation, previous drives,
verified submission, and offline queued submission. These are implementation
slices, not release approval; browser execution against Vue, React, and staging
is still required.

## Current React gaps

### Routing and navigation

Observed:

- `frontend-react/src/routes.js` defines `/`, `/login`, `/drive`, `/drives`,
  and `/404`.
- Vue has driver routes for `/drive`, `/verify`, and `/drives`, plus passenger
  confirmation routes and logout handling.
- React route `visibility` is used for sidebar filtering and guarded rendering.
- Login redirects drivers to `/drive`.

Impact:

- Playwright login contract expects the driver to land on Add Drive.
- Users may access or miss workflows that Vue currently exposes.

Status:

- Implemented on the local release train; still needs full browser execution.

### Add-drive form

Observed:

- React computes distance with
  `Math.max(endMileage - startMileage, 0)`.
- Vue computes the same visible distance clamp.
- React rejects `endMileage <= startMileage`, matching Vue's
  `startMileage >= endMileage` rejection.
- React initializes mileage fields as empty strings, matching Vue.
- React submits through a confirmation dialog; Vue navigates to `/verify`.

Impact:

- Equal-mileage behavior differs from production.
- Initial visible form values may differ.
- The route and confirmation flow differ, which affects browser contract tests
  and users.

Status:

- Distance and validation parity is implemented on the local release train.
- The route-vs-dialog confirmation shape still differs, but the local release
  train now has a browser contract that covers a complete Add Drive submission
  into the confirmation step and unverified skip path.

### Verification/signature

Observed:

- React has `VerifyForm`.
- React skip flow can add an unverified drive.
- React `handleVerify` submits the signature and uses the same RSA verification
  helper for the local result message.
- Vue verifies the signature against passenger RSA values and submits the drive
  through the shared `SUBMIT` flow.

Remaining risk:

- Unverified skip submission has E2E contract coverage.
- Verified signature submission still needs a browser scenario with a valid
  signature fixture.

Next PR candidate:

- Add Drive verified-signature E2E contract.

### Offline and queued submission

Observed:

- Vue stores unsynchronized drives and syncs them when `online` fires.
- React persists Redux state through `redux-persist`.
- The local release train queues submitted React drives first, syncs when
  online, retries on browser `online`, and displays unsynced drives on
  `/drives`.
- The local release train has an offline Playwright contract for unverified
  submission and unsynced-drive visibility.
- The local release train has a reconnect Playwright contract that stubs a
  successful sync response and verifies the queued drive leaves the unsynced
  list.

Remaining risk:

- This is release-critical because offline field usage is core product behavior.
- Full browser execution against Vue and React targets, plus staging validation,
  are still required before React can be considered production-ready.

Next PR candidate:

- PWA/cache update smoke, after core workflow tests are executable in local or
  staging environments.

### PWA/cache behavior

Observed:

- Vue has service-worker registration and update state.
- React has a Create React App shell, but PWA/update behavior needs explicit
  verification before cutover.

Impact:

- Users may have stale cached app shells during a rare major release.
- Mixed old/new client/API behavior is a realistic production risk.

Next PR candidate:

- React PWA/cache update audit, after core workflow parity.

## Historical branch note

`upstream/react-revolution` should be treated as source material, not the source
of truth. It mixes concerns and, in at least the inspected Add Drive form, may
not match the current React code in `master`.

Use it to copy ideas or old scenario material. Do not merge it wholesale.

## Suggested implementation order

1. React login/routing parity.
2. React Add Drive visible distance and validation parity.
3. React verification/signature parity.
4. React previous/unsynced drives view parity.
5. React offline queued submission and sync parity.
6. React mobile/PWA/cache release checks.
7. Package updates.
8. Deployment/cutover configuration.

## Playwright mapping

Existing harness coverage:

- Login lands on Add Drive.
- Add Drive distance updates.
- Lower/equal mileage behavior is visible in the same scenario set.
- Previous drives route renders empty or card-list state.
- Desktop and mobile profiles run the same contract.

Needed next coverage:

- Fill required selects and continue to verification.
- Skip verification and confirm unverified drive behavior.
- Offline queued submission.
- Unsynced drive list and later sync.
- PWA/cache update smoke.
