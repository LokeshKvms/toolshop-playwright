set windows-shell := ["cmd.exe", "/c"]
set dotenv-load

compose := "docker compose -f app/compose.yml"

default:
    @just --list

app-up: app-start app-seed

app-start:
    {{compose}} up -d --wait --wait-timeout 600

app-seed:
    {{compose}} exec -T api php artisan migrate:fresh --seed --force
    {{compose}} exec -T api php artisan cache:clear

app-down:
    {{compose}} down -v

app-logs *args:
    {{compose}} logs {{args}}

app-ps:
    {{compose}} ps

install:
    npm ci
    npx playwright install --with-deps chromium

check: typecheck lint format-check tc-check

typecheck:
    npx tsc --noEmit

lint:
    npx eslint .

format:
    npx prettier --write .

format-check:
    npx prettier --check .

tc-check:
    node scripts/tc.ts check

tc-index:
    node scripts/tc.ts index

tc-new area type +title:
    node scripts/tc.ts new {{area}} {{type}} {{title}}

test *args:
    node -e "fs.rmSync('allure-results', { recursive: true, force: true })"
    npx playwright test {{args}}

report:
    node scripts/coverage.ts
    npx allure generate allure-results --clean

open-report:
    npx allure open site/allure

test-api:
    {{just_executable()}} test --project=api

test-ui:
    {{just_executable()}} test --project=ui

ci: check app-up test
