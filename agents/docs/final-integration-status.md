# Final integration status

Last updated: 2026-07-04

## Current decision

Use one local integration branch for the final React migration candidate:

```text
release/react-revolution-final
```

Push this branch only to the owner's fork after the final validation passes.

This branch starts from the previous local train:

```text
release/react-migration-train
```

## What is already included

- Historical `upstream/react-revolution` work is already in the branch history.
- React parity fixes for login, Add Drive distance validation, previous drives,
  verified and unverified submission, offline queueing, and reconnect sync.
- Backend read-only `diff_mileage` exposure.
- Isolated Playwright E2E harness under `e2e/`.
- Dockerfile compatibility pin for old backend packaging tooling.
- Planning and risk notes under `agents/docs/`.
- Vite/React 19 frontend candidate with login, Add Drive, Previous Drives, and
  computed drive distance smoke-tested in the browser.

## What is not final yet

- Dependency modernization has been started on the final branch. The React
  frontend now targets React 19, Vite, current MUI packages, and `sass` instead
  of Create React App 4, Material UI 4, and `node-sass`.
- Vue is still present in the repository and Docker Compose.
- The local browser E2E suite is present, but the final portable E2E branch
  still needs a review pass and cross-run against Vue/master and React.
- React-only production deployment shape still needs to be made explicit and
  validated on staging.

## Container validation

Validated locally with Podman on 2026-07-04:

```text
podman compose build backend
podman compose build frontend-react
podman compose up -d database backend frontend-react
make COMPOSE="podman compose" populate-database
podman compose run --rm frontend-react yarn lint
podman compose run --rm frontend-react yarn build
podman compose run --rm frontend-react yarn test
```

Current result:

- backend image builds successfully after adding the missing `MarkupPy==1.14`
  wheel hash to `backend/Pipfile.lock`,
- frontend image builds successfully,
- lint passes,
- Vite production build passes,
- Vitest passes,
- browser smoke passes for login, Add Drive distance display, and Previous
  Drives list,
- Vite reports a large main chunk warning that should be optimized later.

## Docker or Podman validation commands

Run these from the repository root on a machine with Docker:

```text
docker compose build frontend-react
docker compose run --rm frontend-react yarn install
docker compose run --rm frontend-react yarn build
docker compose run --rm frontend-react yarn test
docker compose up frontend-react backend database
```

Or replace `docker` with `podman`:

```text
podman compose build frontend-react
podman compose run --rm frontend-react yarn install
podman compose run --rm frontend-react yarn build
podman compose run --rm frontend-react yarn test
podman compose up frontend-react backend database
```

## Final branch checklist

1. Make `release/react-revolution-final` buildable as the future app.
2. Modernize the React frontend dependency/tooling stack deliberately.
3. Remove or disable the Vue frontend only after React has the expected runtime
   and E2E coverage.
4. Keep backend schema changes backward-compatible; the distance feature should
   be computed from existing mileage fields and should not require stored data
   migration.
5. Run backend tests, React tests, and Playwright parity/feature suites.
6. Validate the same branch on staging with mobile and poor-network scenarios.
7. Push to the fork only when the owner explicitly asks.

## Working rule

Vue production behavior remains the contract. If React behavior differs, treat
React as wrong unless the product owner explicitly accepts the change.
