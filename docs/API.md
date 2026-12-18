# IncidentDesk API Reference

Base URL: `http://localhost:5000/api`

**Authentication:** protected endpoints need the header
`Authorization: Bearer <token>` (the token comes from login or register).

**Error format** (all errors look like this):
```json
{ "success": false, "message": "Human readable reason" }
```

---

## Auth

### POST /auth/register
**Access:** Public

**Request body**
```json
{
  "name": "Tests",
  "email": "test@gmail.com",
  "password": "123456",
  "role": "engineer"
}
```

**Response: 201 Created**
```json
{
    "success": true,
    "token": "eyJhbGc.....",
    "user": {
        "_id": "6b24df......",
        "name": "Tests",
        "email": "test@gmail.com",
        "role": "viewer"
    }
}
```

**Errors**

| Status | When | message |
|---|---|---|
| 400 | Invalid fields | `Please provide a valid email` |
| 409 | Email already used | `Email is already registered` |

---

### POST /auth/login
**Access:** Public

**Request body**
```json
{ "email": "test@gmail.com", "password": "123456" }
```

**Response: 200 OK**: same shape as register.

**Errors:** `401` with `Invalid email or password`.

---

### GET /auth/me
**Access:** Logged in

**Response: 200 OK**
```json
{
  
    "success": true,
    "user": {
        "_id": "6b24d.......",
        "name": "Tests",
        "email": "test@gmail.com",
        "role": "viewer",
        "createdAt": "2026-12-18T07:24:59.882Z",
        "updatedAt": "2026-12-18T07:24:59.882Z",
        "__v": 0
    }
}
```

---

## Incidents

### POST /incidents
**Access:** Logged in

**Query parameters**

| Param | Values | Example |
|---|---|---|
| search | text (title or service) | `search=api` |
| severity | low, medium, high, critical | `severity=critical` |
| status | open, investigating, resolved | `status=open` |
| sort | newest, oldest, severity | `sort=severity` |
| page, limit | numbers (limit max 50) | `page=2&limit=8` |

**Example:** `GET /incidents?severity=critical&sort=newest&page=1`

**Response: 200 OK**
```json
{
    "success": true,
    "data": {
        "title": "Payment API Down",
        "description": "Payment API is not responding",
        "service": "engineer",
        "severity": "critical",
        "severityRank": 4,
        "status": "open",
        "assignee": null,
        "createdBy": {
            "_id": "6b24e.....",
            "name": "Aditya"
        },
        "resolvedAt": null,
        "_id": "6b24e.....",
        "createdAt": "2026-12-18T07:48:47.135Z",
        "updatedAt": "2026-12-18T07:48:47.135Z",
        "__v": 0
    }
}
```

---


### PUT /incidents/:id
**Access:** Admin, or the creator or assignee (Engineer)
**Request body:** same fields as POST.
**Response: 200 OK** with the updated incident.
**Errors:** `403` (not your incident), `404` (`Incident not found`), `400` (`Invalid ID format`).

---

### DELETE /incidents/:id
**Access:** Admin only

**Response: 200 OK**
```json
{ "success": true, "message": "Incident deleted" }
```
**Errors:** `403` for engineers and viewers, `404` if not found.

---

### GET /incidents/analytics?range=7
**Access:** Logged in. `range` is 7, 30 or 90 (anything else falls back to 7).

**Response: 200 OK** (timeline shortened here)
```json
{
  "success": true,
  "data": {
    "range": 7,
    "totals": { "all": 3, "active": 2, "open": 1, "investigating": 1, "resolved": 1, "criticalActive": 1 },
    "period": { "created": 3, "resolved": 1, "prevCreated": 0, "prevResolved": 0 },
    "timeline": [
      { "date": "2026-12-17", "label": "Dec 17", "created": 2, "resolved": 1 }
    ],
    "bySeverity": [
      { "name": "critical", "value": 1 },
      { "name": "high", "value": 1 },
      { "name": "medium", "value": 1 },
      { "name": "low", "value": 0 }
    ],
    "byService": [ { "name": "auth-service", "count": 2 } ],
    "avgResolutionHours": 4.5,
    "insight": "1 critical incident is still unresolved. Handle this first."
  }
}
```

---

## Users

### GET /users
**Access:** Admin, Engineer. Add `?all=true` (admin only) to list every user.

**Response: 200 OK**
```json
{
  "success": true,
  "data": [
    { "_id": "665f1a...", "name": "Admin", "email": "admin@incidentdesk.com", "role": "admin" }
  ]
}
```

### PATCH /users/:id/role
**Access:** Admin only

**Request body**
```json
{ "role": "engineer" }
```
**Response: 200 OK**
```json
{
    "success": true,
    "data": {
        "_id": "6b240....",
        "name": "SnehaEngg",
        "role": "viewer"
    }
}
```
**Errors:** `400` (`You cannot change your own role`, or `Invalid role`), `404` (`User not found`).