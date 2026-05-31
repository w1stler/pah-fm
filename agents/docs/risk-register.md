# Risk register

Last updated: 2026-05-31

## Production access and rollback

Risk:

- There is one production environment and a separate company is involved in
  production operations.

Impact:

- A bad release may be hard to diagnose or roll back quickly.

Mitigation:

- Require a named release owner and production contact before any runtime
  release.
- Create a deployment runbook and rollback plan before merging feature code.
- Keep API changes backward-compatible.

## Production and future frontend divergence

Risk:

- Production currently uses Vue, while React is the future frontend.
- React may differ from existing business behavior.

Impact:

- A React rollout could unintentionally change current workflows.

Mitigation:

- Treat Vue production behavior as the contract.
- Add browser-level parity scenarios before changing React behavior or packages.
- Treat React differences as parity gaps unless product owners approve changes.

## Large React branch

Risk:

- `origin/react-revolution` mixes many concerns across CI, deploy, backend,
  dependencies, Vue, and React.

Impact:

- Hard to review, high regression risk, difficult rollback.

Mitigation:

- Do not merge wholesale.
- Split into small PRs with independent validation.
- Use E2E parity scenarios to decide whether each lifted change preserves Vue
  behavior.

## Infrequent releases

Risk:

- Production releases happen rarely, so many changes may accumulate before a
  production cutover.

Impact:

- The final release may be large even if individual PRs are small.
- Diagnosis and rollback become harder if the release candidate is not composed
  carefully.

Mitigation:

- Keep PRs small and reviewed.
- Keep `master` as the production baseline while migration work collects on a
  separate integration branch.
- Use a release candidate branch or tag for final staging validation.
- Do not add fresh feature work directly to the release candidate.
- Run Playwright smoke tests on staging before production coordination.

## Offline and persisted data

Risk:

- The app supports offline drive submission and later synchronization.
- Users may use the app on mobile phones with poor or intermittent internet.

Impact:

- Payload shape changes could break queued drives or old clients.
- A React/PWA change could prevent users from submitting or syncing drives in
  the field.

Mitigation:

- Keep calculated distance read-only or UI-only.
- Do not require clients to submit distance.
- Test old and new create-drive payloads.
- Add Playwright mobile/offline scenarios before React production cutover.
- Preserve queued drive data across app refresh/update scenarios.

## Mobile usability

Risk:

- Most real usage may happen on mobile phones.
- Desktop-only testing can miss layout, scrolling, keyboard, and tap-target
  issues.

Impact:

- Users may be unable to complete drive submission even if desktop tests pass.

Mitigation:

- Include a mobile Playwright project from the first E2E harness.
- Add mobile smoke tests for login, navigation, add-drive mileage fields, and
  distance display.
- Capture mobile screenshots/traces for UI PRs.

## PWA and cache updates

Risk:

- Users may have an old app shell cached on phones.
- A rare major release may change frontend assets/API expectations sharply.

Impact:

- Users can get stuck on stale code, fail to sync queued drives, or see mixed
  old/new behavior.

Mitigation:

- Keep API changes backward-compatible for old clients.
- Test update/refresh behavior before release.
- Avoid removing Vue deployment artifacts until React cutover and rollback are
  proven.
- Document user-facing refresh guidance for the release.

## Multi-country language support

Risk:

- Users in different countries may rely on different languages.

Impact:

- New text may appear untranslated or confusing.

Mitigation:

- Confirm active locales.
- Use existing translation keys where possible.
- For React Transifex source strings, keep source copy stable and push through
  the normal translation workflow only after product copy is approved.

## Staging drift

Risk:

- Staging may not match production data, deployment configuration, or frontend
  version.

Impact:

- Passing staging checks may still miss production-only issues.

Mitigation:

- Document staging URL, version, deployment method, and smoke-test account in a
  non-sensitive runbook.
- Run local contract tests and staging smoke tests before production handoff.
- Confirm production deploy artifact matches what was validated on staging.

## Validation mismatch

Risk:

- Vue currently rejects equal start and end mileage.
- React branch currently allows equal start and end mileage.

Impact:

- Users may see different behavior depending on client.

Mitigation:

- Preserve Vue behavior unless a product owner explicitly approves a change.
- Add E2E coverage for equal and lower ending mileage.
- Align React to Vue once the scenario makes the mismatch visible.
