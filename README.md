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
| `just ci`       | Everything CI runs                   |

## Configuration

| Variable           | Default                 |
| ------------------ | ----------------------- |
| `BASE_URL`         | `http://localhost:4200` |
| `API_URL`          | `http://localhost:8091` |
| `TOOLSHOP_SPRINT`  | `sprint5`               |
| `TOOLSHOP_VERSION` | `2.5`                   |

Point `BASE_URL` and `API_URL` at the hosted site to run without Docker.

## Application under test

[Practice Software Testing](https://github.com/testsmith-io/practice-software-testing) is made by Testsmith and is subject to its own licence. This repo does not include its source; it only runs the public Docker images locally and in CI.

## Roadmap

- [x] M0: skeleton, guardrails, smoke tests, CI static checks
- [x] M1: Toolshop running in Docker locally and in CI
- [ ] M2: typed API clients and API tests
- [ ] M3: page objects, fixtures and UI journeys
- [ ] M4: Allure 3 reporting, sharding, GitHub Pages, Qase
- [ ] M5: accessibility, visual and network mocking tests
- [ ] M6: write up and extract reusable parts
