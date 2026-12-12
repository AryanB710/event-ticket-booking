# Test report

Generated with `npm run test:coverage` in each package on 2026-12-12.

## Backend

```
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.
 RUN  v5.1.2 /Users/aryanbose/Desktop/Incubyte/event-ticket-booking/backend
      Coverage enabled with v8
 ✓ tests/config.test.ts > loadConfig > refuses to start without a strong JWT secret 9ms
 ✓ tests/config.test.ts > loadConfig > uses sensible defaults 1ms
 ✓ tests/config.test.ts > loadConfig > reads values from the environment 1ms
 ✓ tests/app.test.ts > app > responds to the health check 105ms
 ✓ tests/app.test.ts > app > returns a JSON 404 for unknown routes 13ms
 ✓ tests/app.test.ts > app > returns a JSON 400 for malformed JSON bodies 39ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, stores the total and reduces the seats 233ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token without exposing the password 164ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 31ms
 ✓ tests/auth.test.ts > POST /api/auth/register > never lets a user register themselves as an admin 19ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 10ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 10ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > returns all upcoming events when no filters are given 240ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event 212ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 9ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing body with a validation error 7ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for valid credentials 41ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a wrong password with the same generic error 25ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves the seats unchanged 70ms
 ✓ tests/events.test.ts > POST /api/events > requires authentication 49ms
 ✓ tests/events.test.ts > POST /api/events > is forbidden for regular users 57ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > matches part of the name, ignoring case 75ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves the seats unchanged 53ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves the seats unchanged 51ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a unknown email with the same generic error 20ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a request without a password 10ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns the current user for a valid token 25ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns 401 with no header 9ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns 401 with a malformed header 6ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns 401 with an invalid token 8ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, ignoring case 57ms
 ✓ tests/events.test.ts > POST /api/events > rejects an unknown category 46ms
 ✓ tests/events.test.ts > POST /api/events > rejects a negative price 41ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > matches part of the venue 67ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > filters by category 66ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects tickets as a string and leaves the seats unchanged 61ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects null tickets and leaves the seats unchanged 43ms
 ✓ tests/events.test.ts > POST /api/events > rejects a price with more than 2 decimals 38ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 43ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > filters by a date range (inclusive) 60ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > treats a plain date as a whole UTC day 54ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing ticket count and leaves the seats unchanged 47ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking more tickets than are available 40ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking the last seats, after which the event is sold out 48ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative seats 34ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid date 34ms
 ✓ tests/events.test.ts > POST /api/events > rejects a date in the past 34ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > filters by a price range (inclusive) 49ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > combines filters 48ms
 ✓ tests/events.test.ts > POST /api/events > rejects a missing name 33ms
 ✓ tests/events.test.ts > POST /api/events > rejects a code with spaces 31ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 46ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > never returns events that have already started 49ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects from after to 51ms
 ✓ tests/events.test.ts > GET /api/events > requires authentication 34ms
 ✓ tests/events.test.ts > GET /api/events/:id > returns a single event 40ms
 ✓ tests/events.test.ts > GET /api/events/:id > returns 404 for an unknown event 41ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when many bookings arrive at once 150ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 42ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 37ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects minPrice above maxPrice 49ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects an unknown category 52ms
 ✓ tests/events.test.ts > GET /api/events/:id > returns 400 for a non-numeric id 41ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update some fields and keeps the rest 46ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the same code 36ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 50ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price paid even if the event price changes later 47ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects a non-numeric price 64ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects an invalid date 48ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > requires authentication 57ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects taking another event's code 46ms
 ✓ tests/events.test.ts > PUT /api/events/:id > does not allow changing seats directly (use add-seats instead) 40ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 40ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > makes a sold-out event bookable again 56ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 43ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects an empty update 42ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 34ms
 ✓ tests/events.test.ts > PUT /api/events/:id > is forbidden for regular users 35ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 42ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":1.5} 38ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 37ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects adding seats to an event that has started 34ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > is forbidden for regular users 30ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 24ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 39ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 32ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > is forbidden for regular users 30ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first 44ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > marks bookings for events that have started as not cancellable 29ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > requires authentication 21ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns the seats 28ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel someone else's booking 30ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 22ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 21ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 15ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > is blocked while there are confirmed bookings 20ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > is allowed once every booking is cancelled 18ms
 Test Files  6 passed (6)
      Tests  97 passed (97)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   97.42 |    92.56 |   98.97 |   98.29 |                   
 src               |     100 |    94.11 |     100 |     100 |                   
  app.ts           |     100 |       75 |     100 |     100 | 51                
 src/auth          |   97.56 |       90 |     100 |     100 |                   
  authService.ts   |   95.23 |       90 |     100 |     100 | 52                
 src/bookings      |     100 |       90 |     100 |     100 |                   
  ...ingService.ts |     100 |    88.88 |     100 |     100 | 28,75             
 src/db            |    87.5 |       50 |     100 |    87.5 |                   
  database.ts      |   85.71 |       50 |     100 |   85.71 | 11                
 src/events        |   99.18 |    97.82 |     100 |     100 |                   
  eventService.ts  |   96.87 |    93.75 |     100 |     100 | 40                
 src/middleware    |    87.5 |     87.5 |     100 |    91.3 |                   
  auth.ts          |    92.3 |       90 |     100 |     100 | 25                
  errorHandler.ts  |   81.81 |    83.33 |     100 |   81.81 | 30-31             
 src/shared        |   91.66 |    83.33 |   91.66 |   90.47 |                   
  clock.ts         |       0 |      100 |       0 |       0 | 6-7               
  validation.ts    |     100 |       75 |     100 |     100 | 6                 
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 97.42% ( 303/311 )
Branches     : 92.56% ( 112/121 )
Functions    : 98.97% ( 97/98 )
Lines        : 98.29% ( 289/294 )
================================================================================
```

## Frontend

```
 RUN  v5.1.2 /Users/aryanbose/Desktop/Incubyte/event-ticket-booking/frontend
      Coverage enabled with v8
 ✓ src/lib/format.test.ts > formatPrice > formats whole rupees without decimals 110ms
 ✓ src/lib/format.test.ts > formatPrice > keeps paise when there are any 3ms
 ✓ src/lib/format.test.ts > formatPrice > shows free events as Free 1ms
 ✓ src/lib/format.test.ts > formatDateTime > formats in the given time zone 77ms
 ✓ src/lib/format.test.ts > availability > is available when plenty of seats are left 4ms
 ✓ src/lib/format.test.ts > availability > warns when only a few seats are left 0ms
 ✓ src/lib/format.test.ts > availability > is sold out with no seats 2ms
 ✓ src/lib/format.test.ts > availability > is started once the start time is reached, even with seats left 1ms
 ✓ src/lib/format.test.ts > maxTicketsPerBooking > is capped at 10 1ms
 ✓ src/lib/format.test.ts > maxTicketsPerBooking > never exceeds the seats left 3ms
 ✓ src/api/client.test.ts > apiRequest > sends the stored token and JSON body 73ms
 ✓ src/api/client.test.ts > apiRequest > drops empty query parameters 14ms
 ✓ src/api/client.test.ts > apiRequest > turns API errors into ApiError with code and field details 19ms
 ✓ src/api/client.test.ts > apiRequest > calls the unauthorized handler when a logged-in request gets 401 5ms
 ✓ src/api/client.test.ts > apiRequest > reports network failures clearly 9ms
 ✓ src/api/client.test.ts > apiRequest > returns undefined for 204 responses 53ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 258ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 593ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is clicked 166ms
 ✓ src/components/EventForm.test.tsx > EventForm > asks for a date and a price instead of sending empty values 712ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 91ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets are added 449ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking once the event has started 199ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not allow more tickets than seats left or fewer than one 345ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen number of tickets 138ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the error from the server when booking fails 90ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > closes on Cancel 51ms
 ✓ src/components/EventForm.test.tsx > EventForm > submits the entered values for a new event 944ms
 Test Files  5 passed (5)
      Tests  28 passed (28)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   32.43 |    37.86 |      20 |    32.3 |                   
 src               |       0 |      100 |       0 |       0 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 13                
 src/api           |   53.73 |    73.17 |   15.62 |   55.35 |                   
  client.ts        |   94.59 |     90.9 |    62.5 |   96.77 | 20                
  endpoints.ts     |       0 |        0 |       0 |       0 | 11-65             
 src/auth          |       0 |        0 |       0 |       0 |                   
  AuthContext.tsx  |       0 |        0 |       0 |       0 | 23-69             
  RequireAuth.tsx  |       0 |        0 |       0 |       0 | 7-13              
 src/components    |   53.33 |    55.29 |   40.81 |   55.88 |                   
  ...ingDialog.tsx |   88.23 |     87.5 |   66.66 |   93.33 | 55                
  ...irmDialog.tsx |       0 |        0 |       0 |       0 | 15-29             
  ...iltersBar.tsx |       0 |        0 |       0 |       0 | 9-120             
  EventForm.tsx    |   77.14 |    72.22 |      75 |   76.66 | 18-19,66-72       
  Layout.tsx       |       0 |        0 |       0 |       0 | 4-14              
  Modal.tsx        |    87.5 |       25 |      80 |     100 | 12-20             
  Toast.tsx        |       0 |        0 |       0 |       0 | 10-43             
  ui.tsx           |   77.77 |    66.66 |      60 |      75 | 36-44             
 src/lib           |   58.82 |    55.55 |   41.66 |   58.62 |                   
  useResource.ts   |       0 |        0 |       0 |       0 | 17-40             
 src/pages         |       0 |        0 |       0 |       0 |                   
  ...ventsPage.tsx |       0 |        0 |       0 |       0 | 21-209            
  AuthPages.tsx    |       0 |        0 |       0 |       0 | 16-164            
  EventsPage.tsx   |       0 |        0 |       0 |       0 | 13-70             
  ...kingsPage.tsx |       0 |        0 |       0 |       0 | 13-68             
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 32.43% ( 120/370 )
Branches     : 37.86% ( 92/243 )
Functions    : 20% ( 30/150 )
Lines        : 32.3% ( 105/325 )
================================================================================
```
