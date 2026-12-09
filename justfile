set windows-shell := ["cmd.exe", "/c"]

default:
    @just --list

install:
    npm ci
    npx playwright install --with-deps chromium

check: typecheck lint format-check

typecheck:
    npx tsc --noEmit

lint:
    npx eslint .

format:
    npx prettier --write .

format-check:
    npx prettier --check .

test *args:
    npx playwright test {{args}}

test-api:
    just test --project=api

test-ui:
    just test --project=ui

ci: check test
