---
name: Orval date-format field coercion
description: Why OpenAPI date/date-time fields need manual conversion before hitting Drizzle string-mode date columns.
---

Orval's generated Zod schemas turn any OpenAPI `format: date` or `format: date-time` field into `zod.coerce.date()`, so the parsed value is a JS `Date` object at the route-handler boundary — even though the wire format was a plain string.

**Why:** if the Drizzle column is declared `date("col", { mode: "string" })` (common for calendar-style date-only fields), inserting/updating with the raw parsed body throws a TS error ("Date is not assignable to string"), because the column expects a `YYYY-MM-DD` string, not a `Date`.

**How to apply:** in the route handler, convert the coerced `Date` back to a string (e.g. `date.toISOString().slice(0, 10)`) before passing it to `db.insert`/`db.update`. Do this for every date-only field coming through a generated Zod schema when the underlying column is string-mode.
