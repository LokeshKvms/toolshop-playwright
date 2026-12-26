# Notes per milestone

What was worth remembering from each step.

## M0: project setup

Strict TypeScript, ESLint with type information and a CI check came before the first test. Adding them later means fixing every file at once.

## M1: Toolshop in Docker

- CI and local runs use the same compose file, so a CI failure can be repeated locally.
- Image versions are pinned. A test should not fail because the app changed overnight.

## M2: API tests

- Parsing every response with a schema found a bug by itself: search returns a different product shape from the listing ([#3](https://github.com/LokeshKvms/toolshop-playwright/issues/3)).

## M2.5: test cases and bugs

- Test cases live next to the code, and a script checks that the two match.
- `test.fail` keeps a known bug in the suite without turning it red, and says so when the bug is fixed.

## M3: UI tests

- The UI tests take their expected values from the API, so they do not depend on seed data.
- Deleting a product clears the app cache and can break listings that are loading at that moment ([#4](https://github.com/LokeshKvms/toolshop-playwright/issues/4)). Those tests run after everything else.

## M4: reports

- Shards can pass while tests are missing. The merged run also checks that every automated case ran.
- Publishing has to handle a run with no results. The first version would have replaced the report with an empty site.

## M5: accessibility, visual and mocking tests

- Accessibility rules that fail because of an open bug are listed by rule and element, so a new violation on the same page still fails.
- A route pattern such as `**/invoices**` also matches the page `/account/invoices`. Mocks match the API host as well as the path.
- Making the API fail found pages that show nothing at all when it does.
- The [bug hunt](bug-hunt.md) showed the cost of strict schemas: against an older API almost every test stops at the first response.

## M6: write-up

The reusable parts are the response wrapper, the case scripts and the API mocks. They stay in this repo: there is no second project to use them, and a package would add releases and versioning for nothing. If a second project needs them, the case scripts are the first to move. Only the list of areas and the repo URL in them are specific to this project.
