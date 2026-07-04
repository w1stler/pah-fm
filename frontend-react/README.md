# PAH FM React frontend

This frontend is the future React application for PAH Fleet Manager.

The current branch runs it with Vite inside the `frontend-react` Docker Compose
service.

## Docker workflow

From the repository root:

```sh
docker compose build frontend-react
docker compose run --rm frontend-react yarn install
docker compose run --rm frontend-react yarn build
docker compose run --rm frontend-react yarn test
docker compose up frontend-react backend database
```

The app is served at:

```text
http://localhost:8090
```

The backend URL is configured with:

```text
VITE_BACKEND_URL=http://localhost:8000/api/
```

## Local scripts inside the container

```sh
yarn dev
yarn build
yarn test
yarn lint
```
