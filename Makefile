.DEFAULT_GOAL:=help
COMPOSE ?= $(shell \
	if command -v docker-compose >/dev/null 2>&1; then \
		echo docker-compose; \
	elif command -v docker >/dev/null 2>&1; then \
		echo docker compose; \
	elif command -v podman >/dev/null 2>&1; then \
		echo podman compose; \
	else \
		echo docker compose; \
	fi \
)

%: # skip unknown commands
	@:

help:  ## Display this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m<target>\033[0m\n\nTargets:\n"} \
	 /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%17s\033[0m  %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

	@echo
	@echo "   not sure which one to pick? check out README.md"
	@[[ `$(COMPOSE) ps --services --status running | wc -l | xargs` = 4 ]] \
		&& echo "🟢 project is running, head out to http://localhost:8000/" \
		|| echo "⚪ project is stopped, try running 'make start'"
	@echo

start:  ## Start all containers in background
	$(COMPOSE) up --detach

stop:  ## Stop all containers
	$(COMPOSE) stop

build:  ## Build backend & frontend containers
	$(MAKE) build-backend
	$(MAKE) build-frontend
	$(MAKE) build-frontend-react

clean:  ## Clean all caches
	$(COMPOSE) down --volumes --rmi all --remove-orphans
	-rm -r backend/.venv
	-rm -r backend/__pycache__
	-rm -r frontend/node_modules
	-rm -r frontend-react/node_modules

logs:  ## Attach to logs
	$(COMPOSE) logs --tail 100 --follow

lint:  ## Run linters
	$(MAKE) lint-frontend
	$(MAKE) lint-backend

test:  ## Run tests
	$(MAKE) test-frontend
	$(MAKE) test-backend

manage:  ## Use manage.py, i.e make manage populate_database
	$(COMPOSE) exec backend ./manage.py $(filter-out $@,$(MAKECMDGOALS))

build-frontend:  ## Build frontend container
	$(COMPOSE) build frontend

build-frontend-react:  ## Build React frontend container
	$(COMPOSE) build frontend-react

build-backend:  ## Build backend container
	$(COMPOSE) build backend

lint-frontend:  ## Run linters on frontend container
	$(COMPOSE) exec frontend npm run lint:fix
	$(COMPOSE) exec frontend-react yarn run lint:fix

lint-backend:  ## Run linters on backend container
	# we need to cd to upper directory for consistency with github actions
	$(COMPOSE) exec backend sh -c 'cd .. && isort --profile black backend'
	$(COMPOSE) exec backend black .

test-frontend: ## Run tests on frontend container
	$(COMPOSE) exec frontend npm run test
	# $(COMPOSE) exec frontend-react yarn run test

test-backend:  ## Run tests on backend container
	$(COMPOSE) exec backend ./manage.py test

bash-frontend:  ## Enter frontend container
	$(COMPOSE) exec frontend bash

bash-backend:  ## Enter backend container
	$(COMPOSE) exec backend bash

debug-backend:  ## Debug backend container (Django)
	$(word 1,$(COMPOSE)) attach `$(COMPOSE) ps -q backend`

populate-database:  ## Populate database with test data
	$(MAKE) manage populate_database

# AWS Lambda
pack-backend:
	7z a ../lambda.zip ./.venv/lib/python*/site-packages/*
	7z a ../lambda.zip -xr'!.venv' migrations ../backend

pack-frontend:
	npm run build -- --dest ../public
