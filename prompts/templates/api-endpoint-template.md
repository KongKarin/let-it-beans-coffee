# API: [Resource name, e.g. Orders]

> Append new endpoint specifications to `docs/API_REFERENCE.md`.

---

## `[METHOD] /api/[path]`

**Purpose:** one line — what this endpoint does.

**Auth required:** yes/no — which role (customer / admin)?

**Request**
```
[method] /api/[path]
Body: { field: type, ... }
```

**Response (success)**
```
[status code]
{ field: type, ... }
```

**Response (error cases)**
| Status | When |
|---|---|
| 400 | ... |
| 401 | ... |
| 404 | ... |

**Notes:** anything non-obvious — rate limits, side effects (e.g. "clears the cart on success"), related tables touched.

**Added in:** Phase N / TASK-###
