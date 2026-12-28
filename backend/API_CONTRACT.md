# API contract for React integration
Base URL (Development): http://localhost:5050. JSON property names are camelCase; status values are strings. Dates/times in responses are ISO-8601 UTC. Send startTime as ISO-8601 with offset, e.g. 2027-01-01T14:00:00+06:00. Do not send the amount as source of truth. All authenticated requests use Authorization: Bearer <accessToken>.

| Method | Path | Access | Request / result |
|---|---|---|---|
| GET | /health | public | status/serverTime |
| POST | /api/auth/google | public | idToken -> token/profile |
| POST | /api/auth/dev-google | development only | subject, email, name |
| POST | /api/auth/login | public | username/email, password |
| POST | /api/auth/complete-profile | profile token | fullName, username, password, phone, age, gender |
| GET | /api/auth/me | complete | current profile |
| PUT | /api/auth/profile | complete | fullName, phone, age, gender |
| GET | /api/consoles | complete | stations |
| GET | /api/consoles/{id} | complete | station |
| GET | /api/consoles/{id}/slots?date=YYYY-MM-DD&durationHours=2 | complete | Dhaka hourly slots + availability |
| POST | /api/consoles | Admin | name, consoleType, status, maintenanceReason |
| PUT | /api/consoles/{id} | Admin | same as create |
| DELETE | /api/consoles/{id} | Admin | 204 or conflict if history |
| GET | /api/pricing | complete | price rules |
| POST | /api/pricing/quote | complete | numberOfPlayers, durationHours |
| PUT | /api/pricing/{players} | Admin | hourlyRate |
| POST | /api/bookings | Customer | consoleId,startTime,durationHours,numberOfPlayers |
| GET | /api/bookings/my | Customer | own bookings |
| GET | /api/bookings/{id} | owner/Admin | booking |
| POST | /api/bookings/{id}/cancel | owner/Admin | cancelled booking |
| POST | /api/bookings/{id}/end | Admin | end active session |
| POST | /api/payments/create | Customer | bookingId -> checkoutUrl |
| GET | /api/payments/my | Customer | own payment history |
| GET | /api/payments/{id} | owner/Admin | payment details |
| GET | /api/payments/callback?paymentID=...&status=success | gateway | redirect to result page |
| GET | /api/payments/mock-checkout/{gatewayId} | Development | test checkout |
| GET | /api/invoices/{paymentId}/download | owner/Admin | application/pdf |
| GET | /api/admin/dashboard | Admin | totals/status counts/live consoles |
| GET | /api/admin/bookings | Admin | status, consoleId, userId, from, to filters |
| GET | /api/admin/payments | Admin | userId, from, to filters |
| GET | /api/admin/users | Admin | search, sort=name/email/hours/spent, page, pageSize |
| GET | /api/admin/income | Admin | group=daily/monthly/yearly, from, to |
| GET | /api/admin/export/users | Admin | text/csv |
| GET | /api/admin/export/payments | Admin | text/csv, payment filters |
| GET | /api/admin/export/income | Admin | text/csv, income filters |
| POST | /api/admin/maintenance/sweep | Admin | run expiry/completion scan |

OpenAPI describes DTOs. Error responses use HTTP 400 for bad input, 401 missing/invalid token, 403 wrong role or incomplete profile, 404 missing/not owned resource, 409 booking/unique/state conflict. Date range upper limit is exclusive. Do not use profile tokens for complete APIs.

## Example booking request
```json
{
  "consoleId": 1,
  "startTime": "2027-01-01T14:00:00+06:00",
  "durationHours": 2,
  "numberOfPlayers": 2
}
```
Use a future slot from the slots endpoint. Response contains bookingId, amount/rates, status, expiresAt, startTime, endTime and serverTime. To display active session only, compute startTime <= serverTime < endTime and status==Confirmed, then use elapsed client time from initial offset to display countdown; refresh the server time periodically. No separate InUse database status is required.
