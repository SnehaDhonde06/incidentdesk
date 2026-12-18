# Testing

Method: manual UI testing and Postman. Postman collection: `postman/`.

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Register with valid data | 201, token returned | Pass |
| 2 | Register with an existing email | 409 Email already registered | Pass |
| 3 | Register with invalid data | 400 validation message | Pass |
| 4 | Login with wrong password | 401 | Pass |
| 5 | GET /incidents without token | 401 | Pass |
| 6 | Viewer: POST /incidents | 403 | Pass |
| 7 | Engineer creates an incident | 201 | Pass |
| 8 | Engineer edits an incident they do not own | 403 | Pass |
| 9 | Engineer: DELETE /incidents/:id | 403 | Pass |
| 10 | Admin: DELETE /incidents/:id | 200 | Pass |
| 11 | GET /incidents/12345 (bad id) | 400 Invalid ID format | Pass |
| 12 | Search + filter + sort combined | Correct filtered results | Pass |
| 13 | Analytics with range=30 | 200, 30 timeline entries | Pass |
| 14 | Analytics with range=5 | Falls back to 7 days | Pass |
| 15 | Set incident to Resolved, then reopen | resolvedAt set, then cleared | Pass |
| 16 | Admin changes own role | Blocked (400) | Pass |
| 17 | Mobile layout at 390px | Drawer menu, card tables | Pass |

## Bugs found and fixed
- Data saved to the wrong database because the URI had no database name. Fixed with dbName and a corrected URI.>>
- Postman "Route not found": JSON was pasted into the URL field.

## Known limitations
See README.