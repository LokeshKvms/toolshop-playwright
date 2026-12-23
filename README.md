# toolshop-playwright

End to end, API and UI test framework for [Practice Software Testing](https://practicesoftwaretesting.com) (Toolshop), built with Playwright and TypeScript.

## Stack

- Playwright Test with TypeScript in strict mode
- ESLint (flat config) with typescript-eslint and eslint-plugin-playwright
- Prettier
- just as the single entry point for local and CI commands
- husky and lint-staged for pre-commit checks
- GitHub Actions

## Getting started

Requires Node 22 or later (see `.nvmrc`), Docker and [just](https://github.com/casey/just).

```sh
just install
cp .env.example .env
just app-up
just test
```

`just app-up` starts Toolshop from its published Docker images and seeds a fresh database. The UI runs on http://localhost:4200 and the API on http://localhost:8091.

## Commands

| Command         | What it does                         |
| --------------- | ------------------------------------ |
| `just check`    | Type check, lint and format check    |
| `just app-up`   | Start Toolshop and seed the database |
| `just app-seed` | Reset the database to seed data      |
| `just app-down` | Stop Toolshop and remove its data    |
| `just test`     | Run all tests                        |
| `just test-api` | Run API tests only                   |
| `just test-ui`  | Run UI tests only                    |
| `just format`   | Format the codebase                  |
| `just tc-new`   | Create the next test case            |
| `just tc-check` | Check test cases against the tests   |
| `just ci`       | Everything CI runs                   |

## Configuration

| Variable           | Default                 |
| ------------------ | ----------------------- |
| `BASE_URL`         | `http://localhost:4200` |
| `API_URL`          | `http://localhost:8091` |
| `TOOLSHOP_SPRINT`  | `sprint5`               |
| `TOOLSHOP_VERSION` | `2.5`                   |

Point `BASE_URL` and `API_URL` at the hosted site to run without Docker.

## Project layout

```
app/                 Toolshop compose file and nginx config
src/api/             typed API clients, response schemas and token handling
src/data/            test data builders
src/fixtures/        Playwright fixtures and custom matchers
scripts/             test case and label tooling
test-docs/           test cases
src/auth/            saved browser sessions
tests/setup/         signs in once and saves sessions for UI tests
tests/api/           API tests, safe to run fully in parallel
tests/api-catalog/   tests that change the shared catalog
tests/ui/            UI tests
```

## How the tests are organised

- Every API response is checked against a zod schema, which also provides the TypeScript types. A field that changes type or disappears fails the test that touched it.
- Each worker registers its own customer, so tests never share carts, invoices or profiles.
- Login tokens expire after five minutes, so sessions renew them shortly before they run out.
- UI tests start already signed in, using sessions saved by the setup project.
- Tests that change the shared catalog run on their own after everything else. Deleting a product clears the app cache, and concurrent product reads can fail while that happens.

## Test cases and bugs

- Test cases live in [test-docs](test-docs/README.md), one file per case with a `TC-NNNN` ID. Every automated test is tagged with its case, and CI checks that the two stay in sync. See the [index](test-docs/index.md).
- Bugs found in Toolshop are filed as issues with the bug form and tracked on the [bugs board](https://github.com/users/LokeshKvms/projects/1). A test that reproduces an open bug is marked as an expected failure and linked to the issue, so a fix turns CI red until the bug is verified and closed.
- Framework work is one issue per task, grouped by [milestone](https://github.com/LokeshKvms/toolshop-playwright/milestones) and tracked on the [roadmap board](https://github.com/users/LokeshKvms/projects/2).

## Application under test

[Practice Software Testing](https://github.com/testsmith-io/practice-software-testing) is made by Testsmith and is subject to its own licence. This repo does not include its source; it only runs the public Docker images locally and in CI.

## Roadmap

- [x] M0: skeleton, guardrails, smoke tests, CI static checks
- [x] M1: Toolshop running in Docker locally and in CI
- [x] M2: typed API clients and API tests
- [ ] M2.5: GitHub workflow for test cases, bugs and planning
- [ ] M3: page objects, fixtures and UI journeys
- [ ] M4: Allure 3 reporting, sharding, GitHub Pages
- [ ] M5: accessibility, visual and network mocking tests
- [ ] M6: write up and extract reusable parts
