# E2E parity scenarios

Last updated: 2026-05-31

## Goal

Capture current Vue production behavior as executable browser scenarios, then
run the same scenarios against React while React becomes the future frontend.

This should protect us when:

- adding the distance feature polish,
- updating old frontend/backend packages,
- splitting `origin/react-revolution`,
- validating staging before production handoff.
- preserving mobile/PWA behavior for users on poor or intermittent internet.

## Tool decision

Use Playwright.

There is an older Selenium/Behave suite on `origin/react-revolution` under
`behave_test_automation`, but it is not present on current `master` and appears
to require manual Chromedriver setup. Treat it as useful historical scenario
material rather than the default future harness.

Reasons:

- It works well as a cross-frontend parity runner.
- One test suite can target Vue at `http://localhost:8080` and React at
  `http://localhost:8090`.
- It can also target staging with a `BASE_URL` override.
- It can emulate mobile viewports and network offline/online transitions.
- Traces, screenshots, and videos are useful for NGO/staging handoff.
- It is less coupled to one app framework than component-level test tools.

## Contract rule

Vue production behavior is the contract.

React failures should be treated as parity gaps unless a product owner
explicitly approves changing the business behavior.

## Suggested structure

```text
e2e/
  README.md
  playwright.config.js
  tests/
    add-drive-mileage-validation.spec.js
    add-drive-distance.spec.js
    add-drive-submit.spec.js
    drives-list.spec.js
    login.spec.js
  pages/
    login-page.js
    drive-form-page.js
  support/
    drive-api.js
    network.js
```

Suggested run modes:

```text
BASE_URL=http://localhost:8080 npm run test:parity
BASE_URL=http://localhost:8090 npm run test:parity
BASE_URL=http://localhost:8090 npm run test:feature
BASE_URL=https://staging.example.org npm run test:parity
```

The actual staging URL should not be committed if it is sensitive.

Recommended first implementation:

- Add an isolated `e2e` package so old Vue and React dependency trees do not
  block Playwright adoption.
- Keep credentials and URLs configurable through environment variables.
- Start with Chromium desktop and one mobile profile locally; add more browsers
  after the first scenarios are stable.
- Store traces/screenshots only as generated artifacts, not committed files.
- Keep network/offline helpers reusable because poor connectivity is a core
  production condition.

Recommended Playwright projects:

```text
chromium-desktop
mobile-chrome
```

Second-wave projects, after the first suite is stable:

```text
mobile-safari
slow-network-smoke
```

## Initial scenarios

### Login

Purpose:

- Confirm a driver can log in and reach the main app.
- Confirm the login flow is usable on a mobile viewport.

Why:

- Every useful browser scenario depends on a stable authenticated session.

Notes:

- Use test credentials from seeded local data where possible.
- For staging, use a dedicated non-production smoke-test account.

### Add-drive distance display

Purpose:

- Freeze the current visible distance behavior.
- Confirm it is usable on mobile without layout overlap or hidden controls.

Cases:

- Initial/default mileage values show the same distance text Vue shows today.
- Start `100`, end `150` shows `50 km`.
- Start `150`, end `100` shows `0 km` and fails validation on submit.
- Start `100`, end `100` shows `0 km` and follows Vue validation behavior.
- Changing either mileage field updates distance without submitting.
- Mobile viewport can reach start mileage, end mileage, calculated distance,
  and submit controls without broken scrolling or overlap.

Important:

- Do not make React's current behavior the expected behavior if it differs from
  Vue.

### Add-drive required fields

Purpose:

- Ensure required field validation remains equivalent.

Cases:

- Empty submit highlights required fields.
- Missing passenger/project/car blocks progression.
- Mileage errors appear when current Vue behavior says they should.

### Add-drive happy path without passenger verification

Purpose:

- Ensure a driver can submit a drive without the verification step changing
  payload compatibility.

Cases:

- Fill required fields.
- Continue to confirmation.
- Skip verification if that is current Vue behavior.
- Stub the final `POST /drives` response so staging smoke runs do not create
  real records.
- Confirm the submitted payload contains the expected mileage, locations, and
  unverified state.

This scenario is implemented on the local release train for the unverified
skip path. A verified-signature variant still needs a valid signature fixture.

### Mobile navigation smoke

Purpose:

- Protect the real user shape: phones, small screens, and repeated form entry.

Cases:

- Open app on mobile viewport.
- Login.
- Navigate between home, add drive, previous drives, and logout/open menu.
- Confirm touch-sized controls are reachable and text does not block the form.

### Offline queue behavior

Purpose:

- Protect the app's important offline submission promise.
- Protect users in countries where internet may be poor or intermittent.

Cases:

- Go offline after login and seed data load.
- Submit a drive.
- Confirm the app queues the drive.
- Restore network.
- Confirm synchronization.
- Repeat the smoke path on a mobile viewport.

The local release train covers offline unverified submission, visibility in
Previous Drives, and reconnect synchronization after a successful stubbed sync
response.

### PWA/cache update smoke

Purpose:

- Avoid stranding users on stale assets after an infrequent major release.

Cases:

- Load the app once.
- Simulate a new build or service-worker update if practical locally.
- Confirm the app can refresh to the new version without losing queued data.
- Confirm offline cached app shell still opens after initial load.

This may need a dedicated local build setup and can be added after core form
scenarios.

## Rollout use

Before React parity PRs:

- Run scenarios against Vue and record passing behavior.
- Run scenarios against React and record failures as parity gaps.

Before dependency updates:

- Run scenarios before the update.
- Run scenarios after the update.
- Review trace/screenshots only for changed behavior.

Before staging release:

- Run the smoke subset against staging.
- Capture trace/video artifacts for the PR or release notes when feasible.
- Include at least one mobile viewport smoke test.
- Include offline/queued submission evidence before any React production
  cutover.
