# PAH-FM E2E contract tests

This package contains Playwright tests for preserving current production
behavior while React catches up with Vue.

Vue is the contract. React failures should be treated as parity gaps unless a
product owner explicitly approves a behavior change.

## Install

```sh
cd e2e
npm install
npm run install:browsers
```

## Local targets

Use Docker Compose for the local app stack. From the repository root:

```sh
make start
make populate-database
```

When running through Podman, keep the compose command explicit:

```sh
make COMPOSE="podman compose" start
make COMPOSE="podman compose" populate-database
```

If the backend image fails while installing old Python tooling, rebuild after
the Dockerfile packaging-tool pin from the release train:

```sh
docker-compose build --no-cache backend
make start
make populate-database
```

Run the parity contract suite against the current Vue production baseline:

```sh
cd e2e
BASE_URL=http://localhost:8080 npm run test:parity
```

Run the same parity suite against the React/reworked branch:

```sh
BASE_URL=http://localhost:8090 npm run test:parity
```

Run new-feature checks only against the branch that is expected to contain the
feature:

```sh
BASE_URL=http://localhost:8090 npm run test:feature
```

Run the same suite against staging with a dedicated smoke account:

```sh
BASE_URL=https://staging.example.org \
E2E_DRIVER_USERNAME=driver@example.org \
E2E_DRIVER_PASSWORD='secret' \
npm run test:parity
```

The E2E package can be used as an external harness: keep this checkout on the
release train and point `BASE_URL` at whichever branch/environment is currently
running.

## Credentials

Defaults match the seeded local data:

```text
E2E_DRIVER_USERNAME=driver@codeforpoznan.pl
E2E_DRIVER_PASSWORD=pass123
```

For staging, pass a dedicated smoke-test account through environment variables.
Do not commit staging URLs or credentials.

## Write safety

Drive submission tests stub `POST /drives` by default. This lets the suite
assert the payload without creating records in staging.

Only allow real drive writes when that is intentional:

```sh
E2E_ALLOW_REAL_WRITES=true BASE_URL=http://localhost:8090 npm run test:all
```

Do not use `E2E_ALLOW_REAL_WRITES=true` against shared staging unless the test
account and data cleanup are approved.

## Useful commands

```sh
npm test
npm run test:all
npm run test:parity
npm run test:feature
npm run test:list
npm run test:desktop
npm run test:mobile
npm run test:headed
```

## First contract scope

- Driver login.
- Mileage validation copy for lower/equal ending mileage.
- Add-drive submission through the confirmation step.
- Offline add-drive submission queues an unverified drive and keeps it visible
  in Previous Drives.
- Reconnect sync submits the queued drive after the browser comes back online
  and removes it from the unsynchronized list.
- Add-drive distance display in the feature suite.
- Mobile layout smoke for the add-drive form.

The submission contract stubs the final `POST /drives` response in the browser
so staging runs do not create real drive records while still asserting the
payload sent by the app.

PWA/cache update checks remain release-critical for React cutover and should be
added after the core form/offline harness is stable.
