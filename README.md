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

Requires Node 22 or later (see `.nvmrc`) and [just](https://github.com/casey/just).

```sh
just install
cp .env.example .env
just test
```

## Commands

| Command         | What it does                      |
| --------------- | --------------------------------- |
| `just check`    | Type check, lint and format check |
| `just test`     | Run all tests                     |
| `just test-api` | Run API tests only                |
| `just test-ui`  | Run UI tests only                 |
| `just format`   | Format the codebase               |
| `just ci`       | Everything CI runs                |

## Configuration

| Variable   | Default                                   |
| ---------- | ----------------------------------------- |
| `BASE_URL` | `https://practicesoftwaretesting.com`     |
| `API_URL`  | `https://api.practicesoftwaretesting.com` |

## Roadmap

- [x] M0: skeleton, guardrails, smoke tests, CI static checks
- [ ] M1: Toolshop running in Docker locally and in CI
- [ ] M2: typed API clients and API tests
- [ ] M3: page objects, fixtures and UI journeys
- [ ] M4: Allure 3 reporting, sharding, GitHub Pages, Qase
- [ ] M5: accessibility, visual and network mocking tests
- [ ] M6: write up and extract reusable parts
