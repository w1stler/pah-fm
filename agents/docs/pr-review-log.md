# PR review log

Last updated: 2026-05-31

## Branches

### `master`

Observed locally:

- Current checkout base before this work: `024b4a6f2ffbb6bf6e96b2de6fd6c1f39c8a347c`.
- Contains backend, legacy Vue frontend, and React frontend directories.
- Current work for this doc PR is on `codex/agent-sanity-check`.

### `origin/react-revolution`

Observed locally:

- Head: `958a6d318b7b4712a0184ed9c54ec342ac20589e`
- Last visible commit: `#583 - improved styling and validation of Add Drive form (#614)`
- Large diff against `master`: 125 files changed, with CI/deploy, backend,
  Docker, Vue, and React changes mixed together.

Recent visible commits:

```text
958a6d3 #583 - improved styling and validation of Add Drive form (#614)
715b346 Update dependencies plus eslint (#612)
5bb6527 Sync recent changes from master branch (#601)
4dfc00a Pah 586 (#587)
b56ad5c Pah-567 Login form (#585)
adf9190 Add New Drive View (#584)
0cb37e1 Fix displaying of favicons (#582)
0ee863f Sidebar component (#580)
19b9d25 572 bump transifex (#577)
557678d Add material UI and rtl support (#578)
e220dad Add transifex (#573)
11d0d3a Pah react/add bootstrap (#566)
473bc50 Translations i18n (#565)
5f58dee React revolution (#563)
```

Review stance:

- Do not review this branch as one PR.
- Split by concern: deploy/CI, backend dependency changes, React bootstrapping,
  translation infrastructure, login, sidebar, add-drive form, verification flow.
- Prefer cherry-picking or reimplementing small pieces over merging the branch
  wholesale.
- Future migration PR branches should target `release/react-migration-train`
  after that branch is created from `master`; use `origin/react-revolution` as
  source material or a local lab branch.

Notable test material:

- `origin/react-revolution` contains `behave_test_automation`, a Selenium 3 /
  Behave suite with login, logout, add-drive, and confirm-drive scenarios.
- The suite is not present on current `master`.
- Its README requires manually downloading Chromedriver to `/usr/local/bin`, so
  it is probably better treated as historical scenario documentation than as the
  target harness.

## First review target candidates

1. Docs-only sanity check under `agents/docs`.
2. Production baseline docs.
3. Test command/runbook fixes.
4. Backend read-only distance field, if product scope requires API exposure.
5. Frontend distance UI hardening in the production frontend.
6. React add-drive distance parity and tests.

## Review checklist template

Use this for each small PR:

```text
Scope:
Risk:
Files touched:
Manual checks:
Automated checks:
Rollback:
Open questions:
```
