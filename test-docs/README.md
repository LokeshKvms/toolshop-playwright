# Test docs

Every test case lives here as one Markdown file, and every automated test points back to one case.

## Layout

```
test-docs/
  index.md               generated list of all cases
  cases/<area>/TC-NNNN.md
```

## Case format

```markdown
---
id: TC-0040
title: Customer checkout creates an invoice that matches the cart
area: checkout
type: api
priority: high
automation: automated
status: active
bugs: []
---

## Preconditions

## Steps

## Expected
```

| Field        | Values                                                |
| ------------ | ----------------------------------------------------- |
| `area`       | auth, catalog, cart, checkout, admin, platform        |
| `type`       | api, ui, e2e                                          |
| `priority`   | high, medium, low                                     |
| `automation` | automated, manual, planned                            |
| `status`     | active, draft, retired                                |
| `bugs`       | issue numbers of bugs found by or affecting this case |

IDs are global and never reused. The area is a field, so a case keeps its ID if it moves.

## Commands

| Command                             | What it does                                                  |
| ----------------------------------- | ------------------------------------------------------------- |
| `just tc-new <area> <type> <title>` | Creates the next case from the template and updates the index |
| `just tc-index`                     | Regenerates `index.md`                                        |
| `just tc-check`                     | Checks cases and tests against each other, runs in CI         |

## Linking tests to cases

Tag each test with exactly one case ID:

```ts
test('removes a product', { tag: '@TC-0018' }, async ({ api }) => {});
```

`just tc-check` fails when:

- two cases share an ID, or a file name or folder does not match its case
- a test has no case tag, more than one, or points to a missing or retired case
- a case is marked `automated` but no test carries its tag, or is marked `manual` or `planned` but has one
- a test links a bug that its case does not list
- `index.md` is out of date

## Known bugs

A test that reproduces an open bug is declared with `test.fail` and linked to the issue:

```ts
test.fail(
  'rejects an out-of-stock product',
  { tag: '@TC-0053', annotation: knownBug(1) },
  async () => {},
);
```

It passes while the bug is present. When the bug is fixed the test starts passing for real, Playwright reports it as an unexpected pass and CI goes red. Change `test.fail` to `test`, verify the fix and close the issue.
