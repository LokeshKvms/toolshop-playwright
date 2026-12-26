# Bug hunt: sprint5-with-bugs

Toolshop ships a build with bugs added on purpose. These are the ones found in version 2.5, each checked against the normal `sprint5` 2.5 build, which does not have them.

The suite cannot simply be pointed at this build. It has an older API (numeric IDs, flat addresses, no QUERY method) and hash URLs, so 73 tests fail before reaching the behaviour they check. The defects below were found with separate API and browser checks that follow the listed cases.

## API

| Severity | Defect                                                                                           | Case                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| critical | A signed-in customer can delete any product. `DELETE /products/{id}` returns 204 instead of 403. | [TC-0050](../test-docs/cases/admin/TC-0050.md)                                               |
| critical | Registration and `GET /users/me` return the password hash.                                       | [TC-0001](../test-docs/cases/auth/TC-0001.md), [TC-0009](../test-docs/cases/auth/TC-0009.md) |
| critical | Registering an email that is taken returns a password hint: "Name of your cat!".                 | [TC-0002](../test-docs/cases/auth/TC-0002.md)                                                |
| major    | `POST /messages` accepts "bad" as an email address.                                              | no case                                                                                      |

## UI

| Severity | Defect                                                                                                                        | Case                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| major    | The plus and minus buttons on the product page do not change the quantity.                                                    | no case                                                                                      |
| major    | Adding a product to the cart shows "Oeps, something went wrong." although the product is added.                               | [TC-0062](../test-docs/cases/cart/TC-0062.md)                                                |
| major    | Every line total in the cart is $00.00. The cart total is right.                                                              | [TC-0062](../test-docs/cases/cart/TC-0062.md), [TC-0063](../test-docs/cases/cart/TC-0063.md) |
| major    | Sorting by price is reversed: low to high starts with the most expensive.                                                     | [TC-0058](../test-docs/cases/catalog/TC-0058.md)                                             |
| major    | Sorting by name is reversed: A to Z starts with Wood Saw.                                                                     | [TC-0059](../test-docs/cases/catalog/TC-0059.md)                                             |
| major    | The contact form says "Subject is required" after a subject is chosen, so no message can be sent.                             | no case                                                                                      |
| major    | The profile form has first and last name swapped, and shows "City not found" as the city.                                     | no case                                                                                      |
| major    | The Home link opens the contact page.                                                                                         | no case                                                                                      |
| minor    | After signing in, the menu shows "User Data not found" instead of the customer's name.                                        | [TC-0012](../test-docs/cases/auth/TC-0012.md)                                                |
| minor    | The category menu has an "UNDEFINED" entry in place of Other. Special Tools is replaced by Chainsaws, which opens a 404 page. | no case                                                                                      |
| minor    | The contact form shows no error for an invalid email address.                                                                 | no case                                                                                      |
| minor    | The contact subjects include "Error 101: Subject not found" and "Error 202: Translation error".                               | no case                                                                                      |
| minor    | The shop logo and the search icon are broken images.                                                                          | no case                                                                                      |
| trivial  | Misspelled labels: "Contakt" in the menu and "Sorth" above the sort list. The cart has two columns called Total.              | no case                                                                                      |

Not covered: placing an order (this build needs a mail server that the local setup does not run) and the admin pages.
