# Test cases

One Markdown file per case, under `cases/<area>/`. Each automated test is tagged with the case it covers. [index.md](index.md) lists them all.

```markdown
---
id: TC-0053
title: Out-of-stock products cannot be checked out
area: checkout
type: api
automation: automated
bugs: [1]
---

## Preconditions

- A product with in_stock false

## Steps

1. Add the product to a cart
2. Check out the cart

## Expected

- Checkout is rejected and no invoice is created
```

- `area`: auth, catalog, cart, checkout, admin, platform
- `type`: api, ui, e2e
- `automation`: automated, manual, planned
- `bugs`: issues this case found, if any. Leave it out when there are none.
- Preconditions are optional.

## Commands

- `just tc-new <area> <type> <title>` adds the next ID and updates the index.
- `just tc-index` rebuilds the index.
- `just tc-check` runs in CI and fails if a test has no case tag, a tag points at a missing case, an automated case has no test, a linked bug is missing from `bugs`, or the index is stale.

## Known bugs

A test for an open bug uses `test.fail` and links the issue:

```ts
test.fail('rejects an out-of-stock product', { tag: '@TC-0053', annotation: knownBug(1) }, ...);
```

It passes while the bug exists. Once the app is fixed it fails as an unexpected pass, which is the signal to switch it to `test` and close the issue.
