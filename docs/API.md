# Zaku API

REST API under `/api/v1`, JSON in and out. The backend serves it on the same port as the frontend (default `3000`).

## Basics

**Group header.** Every endpoint except `/api/test` and `/api/v1/groups` (create / join) needs an `x-group-id` header with the group code. A code that doesn't belong to an existing group gets `401` — groups are only created through `POST /api/v1/groups`.

```bash
curl -H "x-group-id: DOM-AB12" http://localhost:3000/api/v1/lists
```

**Errors.** Every error has a stable `code` and a Polish `message`; messages with numbers also carry `params`:

```json
{ "code": "INVALID_GROUP_CODE", "params": { "min": 3, "max": 64 }, "message": "Kod grupy musi mieć 3-64 znaków (litery, cyfry, - lub _)" }
```

Clients translate by `code` (see [Translations](TRANSLATING.md)). Unexpected failures return `500` with `SERVER_ERROR`.

**Soft delete.** Lists, products, recipes and deposit vouchers are not removed from the database, they get a `deleted_at` date.

## Groups

| Method        | Endpoint                | Description                                  |
| ------------- | ----------------------- | -------------------------------------------- |
| `POST`        | `/api/v1/groups`        | create a group with the given code           |
| `POST`        | `/api/v1/groups/join`   | check that a group exists (never creates it) |
| `GET` / `PUT` | `/api/v1/groups/settings` | settings shared by the group (`currency`)  |

```bash
curl -X PUT -H "x-group-id: DOM-AB12" -H "Content-Type: application/json" \
  -d '{"currency":"EUR"}' http://localhost:3000/api/v1/groups/settings
```

`currency` only changes how amounts are labelled; nothing is converted. Allowed codes: PLN, EUR, USD, GBP, CZK, CHF, SEK, NOK, DKK, HUF, RON, UAH.

## Shopping lists and products

| Method           | Endpoint                                     | Description                                     |
| ---------------- | -------------------------------------------- | ----------------------------------------------- |
| `GET`            | `/api/v1/lists`                              | shopping lists in the group                     |
| `POST`           | `/api/v1/lists`                              | create a list                                   |
| `GET`            | `/api/v1/lists/:id`                          | list details with its products                  |
| `PUT` / `DELETE` | `/api/v1/lists/:id`                          | edit / delete a list                            |
| `POST`           | `/api/v1/lists/:id/items`                    | add a product to a list                         |
| `PUT`            | `/api/v1/lists/:id/items/mark-all`           | mark everything as purchased                    |
| `PUT`            | `/api/v1/lists/:id/items/reset-all`          | reset the "purchased" state                     |
| `DELETE`         | `/api/v1/lists/:id/items/delete-completed`   | remove purchased items                          |
| `DELETE`         | `/api/v1/lists/:id/items/delete-all`         | clear a list                                    |
| `POST`           | `/api/v1/lists/add-from-recipe`              | add a recipe's ingredients to a list            |
| `POST`           | `/api/v1/lists/:id/seen`                     | mark a list as seen by this device (`deviceId`) |
| `GET`            | `/api/v1/items`                              | products from all lists                         |
| `GET`            | `/api/v1/items/completed`                    | purchased products, paged (`cursor`, `limit`, `until=yyyy-MM-dd`), with who bought them |
| `PUT` / `DELETE` | `/api/v1/items/:id`                          | edit / delete a single product                  |

## Recipes

| Method           | Endpoint               | Description                                      |
| ---------------- | ---------------------- | ------------------------------------------------ |
| `GET`            | `/api/v1/recipes`      | recipes in the group                             |
| `GET`            | `/api/v1/recipes/:id`  | one recipe                                       |
| `POST` / `PUT`   | `/api/v1/recipes` `/:id` | create / edit a recipe (multipart, `image` field) |
| `DELETE`         | `/api/v1/recipes/:id`  | delete a recipe                                  |

## Meal planner

| Method           | Endpoint                         | Description                                          |
| ---------------- | -------------------------------- | ---------------------------------------------------- |
| `GET` / `POST`   | `/api/v1/planner/people`         | people in the planner / add one                      |
| `PUT` / `DELETE` | `/api/v1/planner/people/:id`     | edit / remove a person (their meals become shared)   |
| `GET` / `POST`   | `/api/v1/planner/meals`          | meals in a date range (`from`, `to`) / plan a meal   |
| `DELETE`         | `/api/v1/planner/meals/:id`      | remove a planned meal                                |
| `GET`            | `/api/v1/planner/ingredients`    | summed ingredients of the planned recipes in a range |

```bash
curl -H "x-group-id: DOM-AB12" \
  "http://localhost:3000/api/v1/planner/meals?from=2026-11-09&to=2026-11-15"
```

Dates are `yyyy-MM-dd`.

## Deposit vouchers and shops

| Method           | Endpoint                       | Description                                       |
| ---------------- | ------------------------------ | ------------------------------------------------- |
| `GET`            | `/api/v1/deposits`             | vouchers (`sort`, `order`, `used`, `limit`, `offset`) |
| `GET`            | `/api/v1/deposits/summary`     | amount to collect and vouchers expiring soon      |
| `PUT` / `DELETE` | `/api/v1/deposits/:id`         | edit / delete a voucher                           |
| `PUT`            | `/api/v1/deposits/:id/used`    | mark a voucher as used / not used (`{ "used": true }`) |
| `POST`           | `/api/v1/scan`                 | read the barcode from a photo (nothing is saved)  |
| `POST`           | `/api/v1/scan/deposit`         | save a voucher with its photo                     |
| `GET`            | `/api/v1/shops`                | shops with this group's favourite / hidden status |
| `PUT`            | `/api/v1/shops/:id/status`     | `{ "status": "favorite" \| "hidden" \| null }`    |

## Push notifications

| Method   | Endpoint                          | Description                                     |
| -------- | --------------------------------- | ----------------------------------------------- |
| `GET`    | `/api/v1/push/vapid-public-key`   | public VAPID key, for `pushManager.subscribe()` |
| `POST`   | `/api/v1/push/subscribe`          | save this device's push subscription            |
| `DELETE` | `/api/v1/push/subscribe`          | remove this device's push subscription          |

Push needs HTTPS outside `localhost` (see [Environment Variables](../README.md#environment-variables)).
