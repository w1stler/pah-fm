# React parity gap audit

Last updated: 2026-05-31

## Scope

This audit compares the current Vue production contract with the React frontend
currently present in this repo and the historical `upstream/react-revolution`
branch.

Vue remains the behavior contract.

## Summary

React is useful as the future direction, but it is not ready to replace Vue.
The risky gaps are not visual polish; they are workflow and field-operation
behavior:

- login routing and route protection,
- add-drive mileage validation parity,
- verification/signature parity,
- offline queued submission and sync,
- mobile/PWA update behavior.

## Current React gaps

### Routing and navigation

Observed:

- `frontend-react/src/routes.js` defines `/`, `/login`, `/drive`, and `/404`.
- Vue has driver routes for `/drive`, `/verify`, and `/drives`, plus passenger
  confirmation routes and logout handling.
- React route `visibility` is used for sidebar filtering, but route rendering
  does not enforce authentication.
- Login currently redirects to `/`, while Vue redirects drivers to `/drive`.

Impact:

- Playwright login contract expects the driver to land on Add Drive.
- Users may access or miss workflows that Vue currently exposes.

Next PR candidate:

- React login/routing parity.

### Add-drive form

Observed:

- React computes distance with
  `Math.max(endMileage - startMileage, 0)`.
- Vue computes the same visible distance clamp.
- React allows `endMileage == startMileage`.
- Vue rejects `startMileage >= endMileage`.
- React initializes mileage fields to `0`; Vue initializes them as empty
  strings.
- React submits through a confirmation dialog; Vue navigates to `/verify`.

Impact:

- Equal-mileage behavior differs from production.
- Initial visible form values may differ.
- The route and confirmation flow differ, which affects browser contract tests
  and users.

Next PR candidate:

- React Add Drive distance and validation parity.

### Verification/signature

Observed:

- React has `VerifyForm`.
- React skip flow can add an unverified drive.
- React `handleVerify` currently logs values and does not complete verified
  drive submission.
- Vue verifies the signature against passenger RSA values and submits the drive
  through the shared `SUBMIT` flow.

Impact:

- Verified drive workflow is incomplete in React.
- Passenger-verification parity cannot be claimed yet.

Next PR candidate:

- React drive verification parity.

### Offline and queued submission

Observed:

- Vue stores unsynchronized drives and syncs them when `online` fires.
- React persists Redux state through `redux-persist`, but the drive add flow
  posts directly to the API and has no visible unsynced-drive queue.
- React search did not find `navigator.onLine`, `online`, `offline`, or service
  worker sync handling.

Impact:

- Users on poor mobile internet could lose or fail to submit drives in React.
- This is release-critical because offline field usage is core product behavior.

Next PR candidate:

- React offline queued-drive parity.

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
- Desktop and mobile profiles run the same contract.

Needed next coverage:

- Fill required selects and continue to verification.
- Skip verification and confirm unverified drive behavior.
- Offline queued submission.
- Unsynced drive list and later sync.
- PWA/cache update smoke.

