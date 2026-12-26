# toolshop-playwright

[![ci](https://github.com/LokeshKvms/toolshop-playwright/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LokeshKvms/toolshop-playwright/actions/workflows/ci.yml)

API and UI tests for [Practice Software Testing](https://practicesoftwaretesting.com) (Toolshop), written with Playwright and TypeScript.

Results from `main`: [test coverage](https://lokeshkvms.github.io/toolshop-playwright/) and [Allure report](https://lokeshkvms.github.io/toolshop-playwright/allure/).

## Running it

You need Node 26 (see `.nvmrc`), Docker and [just](https://github.com/casey/just).

```sh
just install
cp .env.example .env
just app-up
just test
```

`just app-up` starts Toolshop from its Docker images and seeds the database. The UI is on http://localhost:4200 and the API on http://localhost:8091. To test the hosted site instead, point `BASE_URL` and `API_URL` in `.env` at it.

| Command                       | What it does                                                           |
| ----------------------------- | ---------------------------------------------------------------------- |
| `just test`                   | Run every test                                                         |
| `just test-api`               | API tests, then the catalog tests                                      |
| `just test-ui`                | UI tests, then the catalog tests                                       |
| `just report`                 | Build the coverage page and Allure report in `site/` from the last run |
| `just open-report`            | Open the Allure report                                                 |
| `just check`                  | Type check, lint, format and case check                                |
| `just app-seed`               | Reset the database                                                     |
| `just app-down`               | Stop Toolshop and delete its data                                      |
| `just tc-new area type title` | Add a test case                                                        |

## Layout

```
app/                Toolshop compose file and nginx config
src/api/            API clients, response schemas, token handling
src/data/           test data builders
src/fixtures/       Playwright fixtures and custom matchers
src/pages/          page objects
tests/api/          API tests, run fully in parallel
tests/catalog/      tests that change the catalog, run last
tests/ui/           UI tests
test-docs/          test cases
scripts/            test case, report and GitHub tooling
```

## Notes

- Every response is parsed with a zod schema, which also gives the types. A missing or retyped field fails the test that read it.
- Each worker registers its own customer, so tests never share carts or invoices.
- Tokens last five minutes and are renewed shortly before they expire.
- Signed-in UI tests put a token in place before the app loads, so they never use the login form.
- Deleting a product flushes the app cache, and listings running at that moment can fail ([#4](https://github.com/LokeshKvms/toolshop-playwright/issues/4)). Tests that change the catalog therefore run after everything else.

## CI

Every push to `main`, pull request and nightly run splits the tests over three jobs, each with its own Toolshop. The `test` job merges their results and fails if any test failed or fewer tests ran than there are automated cases. Runs on `main` publish the report to GitHub Pages, along with the history that feeds its graphs.

A nightly failure opens an issue for each failing case, or comments on the one already open. The `manual run` workflow opens an issue with a checklist of cases to run by hand.

## Test cases and bugs

Each test is tagged with a case from [test-docs](test-docs/README.md), and CI checks the two match. Bugs found in Toolshop are issues on the [bugs board](https://github.com/users/LokeshKvms/projects/1); a test that reproduces one is marked as an expected failure. Framework work is on the [roadmap board](https://github.com/users/LokeshKvms/projects/2), grouped by milestone.

## Roadmap

- [x] M0: project setup and CI checks
- [x] M1: Toolshop in Docker, locally and in CI
- [x] M2: API clients and API tests
- [x] M2.5: test cases and bug tracking on GitHub
- [x] M3: page objects and UI journeys
- [x] M4: Allure reports, sharding, GitHub Pages
- [ ] M5: accessibility, visual and network mocking tests
- [ ] M6: write-up

## Licence

Toolshop is made by [Testsmith](https://github.com/testsmith-io/practice-software-testing) under its own licence. This repo does not include its source and only runs its public Docker images.
