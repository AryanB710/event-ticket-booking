# Test report

Generated with `npm run test:coverage` in each package on 2026-12-12.

## Backend

```
 RUN  v5.1.2 /Users/aryanbose/Desktop/Incubyte/event-ticket-booking/backend
      Coverage enabled with v8
 ✓ tests/multiProcessBooking.test.ts > booking from several processes at once > sells exactly the available seats with no errors other than sold out 1243ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token without exposing the password 236ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > returns the original booking when the same request is retried 326ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, stores the total and reduces the seats 278ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 59ms
 ✓ tests/auth.test.ts > POST /api/auth/register > never lets a user register themselves as an admin 25ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 16ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > replays even if the event sold out after the first request 78ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 8ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 26ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing body with a validation error 7ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for valid credentials 27ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a wrong password with the same generic error 24ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > returns all upcoming events when no filters are given 359ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event 370ms
 ✓ tests/events.test.ts > POST /api/events > requires authentication 54ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves the seats unchanged 105ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves the seats unchanged 72ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > creates separate bookings for different keys 51ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > rejects reusing a key for a different request 65ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a unknown email with the same generic error 19ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a request without a password 19ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns the current user for a valid token 26ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns 401 with no header 7ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns 401 with a malformed header 5ms
 ✓ tests/auth.test.ts > GET /api/auth/me > returns 401 with an invalid token 5ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > matches part of the name, ignoring case 182ms
 ✓ tests/events.test.ts > POST /api/events > is forbidden for regular users 63ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves the seats unchanged 57ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects tickets as a string and leaves the seats unchanged 74ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > scopes keys to the user, so two users can use the same key 102ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > matches part of the venue 88ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > filters by category 67ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, ignoring case 96ms
 ✓ tests/events.test.ts > POST /api/events > rejects an unknown category 55ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects null tickets and leaves the seats unchanged 72ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > does not store a key when the booking fails, so the retry can succeed 133ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > filters by a date range (inclusive) 84ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing ticket count and leaves the seats unchanged 77ms
 ✓ tests/events.test.ts > POST /api/events > rejects a negative price 91ms
 ✓ tests/events.test.ts > POST /api/events > rejects a price with more than 2 decimals 45ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > treats a plain date as a whole UTC day 66ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > filters by a price range (inclusive) 66ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > rejects malformed keys 71ms
 ✓ tests/idempotentBooking.test.ts > Idempotency-Key on POST /api/events/:id/book > works as before without a key 64ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 58ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative seats 53ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking more tickets than are available 85ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking the last seats, after which the event is sold out 65ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > combines filters 50ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > never returns events that have already started 81ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid date 46ms
 ✓ tests/events.test.ts > POST /api/events > rejects a date in the past 49ms
 ✓ tests/events.test.ts > POST /api/events > rejects a missing name 35ms
 ✓ tests/config.test.ts > loadConfig > refuses to start without a strong JWT secret 7ms
 ✓ tests/config.test.ts > loadConfig > uses sensible defaults 2ms
 ✓ tests/config.test.ts > loadConfig > reads values from the environment 2ms
 ✓ tests/app.test.ts > app > responds to the health check 95ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects from after to 56ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects minPrice above maxPrice 47ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when many bookings arrive at once 156ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 36ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 33ms
 ✓ tests/events.test.ts > POST /api/events > rejects a code with spaces 34ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 42ms
 ✓ tests/events.test.ts > GET /api/events > requires authentication 35ms
 ✓ tests/app.test.ts > app > returns a JSON 404 for unknown routes 16ms
 ✓ tests/app.test.ts > app > returns a JSON 400 for malformed JSON bodies 24ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects an unknown category 48ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects a non-numeric price 48ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > rejects an invalid date 46ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 36ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price paid even if the event price changes later 43ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 33ms
 ✓ tests/events.test.ts > GET /api/events/:id > returns a single event 36ms
 ✓ tests/events.test.ts > GET /api/events/:id > returns 404 for an unknown event 32ms
 ✓ tests/events.test.ts > GET /api/events/:id > returns 400 for a non-numeric id 29ms
 ✓ tests/eventSearch.test.ts > GET /api/events/search > requires authentication 39ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > makes a sold-out event bookable again 38ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 34ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 33ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update some fields and keeps the rest 40ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the same code 32ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects taking another event's code 35ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":1.5} 36ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 33ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects adding seats to an event that has started 31ms
 ✓ tests/events.test.ts > PUT /api/events/:id > does not allow changing seats directly (use add-seats instead) 32ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects an empty update 31ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 28ms
 ✓ tests/events.test.ts > PUT /api/events/:id > is forbidden for regular users 31ms
 ✓ tests/bookingInvariants.test.ts > booking invariants (property-based) > never loses, invents or oversells seats, and matches a simple model of the rules 1477ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > is forbidden for regular users 31ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 30ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first 47ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 33ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 29ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > is forbidden for regular users 32ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > marks bookings for events that have started as not cancellable 32ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > requires authentication 22ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns the seats 31ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel someone else's booking 29ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 24ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 19ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 15ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > is blocked while there are confirmed bookings 20ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > is allowed once every booking is cancelled 22ms
 Test Files  9 passed (9)
      Tests  107 passed (107)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   97.59 |    94.24 |   99.02 |    98.4 |                   
 src               |     100 |    94.11 |     100 |     100 |                   
  app.ts           |     100 |       75 |     100 |     100 | 51                
 src/auth          |   97.56 |       90 |     100 |     100 |                   
  authService.ts   |   95.23 |       90 |     100 |     100 | 52                
 src/bookings      |     100 |    97.22 |     100 |     100 |                   
  ...ingService.ts |     100 |    96.15 |     100 |     100 | 47                
 src/db            |   94.11 |       75 |     100 |   93.33 |                   
  database.ts      |   93.75 |       75 |     100 |   92.85 | 26                
 src/events        |   99.18 |    97.82 |     100 |     100 |                   
  eventService.ts  |   96.87 |    93.75 |     100 |     100 | 40                
 src/middleware    |    87.5 |     87.5 |     100 |    91.3 |                   
  auth.ts          |    92.3 |       90 |     100 |     100 | 25                
  errorHandler.ts  |   81.81 |    83.33 |     100 |   81.81 | 30-31             
 src/shared        |      92 |    83.33 |    92.3 |    90.9 |                   
  clock.ts         |       0 |      100 |       0 |       0 | 6-7               
  validation.ts    |     100 |       75 |     100 |     100 | 6                 
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 97.59% ( 325/333 )
Branches     : 94.24% ( 131/139 )
Functions    : 99.02% ( 102/103 )
Lines        : 98.4% ( 308/313 )
================================================================================
```

## Frontend

```
 RUN  v5.1.2 /Users/aryanbose/Desktop/Incubyte/event-ticket-booking/frontend
      Coverage enabled with v8
 ✓ src/api/client.test.ts > apiRequest > sends the stored token and JSON body 24ms
 ✓ src/api/client.test.ts > apiRequest > sends extra headers such as an idempotency key 3ms
 ✓ src/api/client.test.ts > apiRequest > drops empty query parameters 1ms
 ✓ src/api/client.test.ts > apiRequest > turns API errors into ApiError with code and field details 2ms
 ✓ src/api/client.test.ts > apiRequest > calls the unauthorized handler when a logged-in request gets 401 2ms
 ✓ src/api/client.test.ts > apiRequest > reports network failures clearly 4ms
 ✓ src/api/client.test.ts > apiRequest > returns undefined for 204 responses 3ms
 ✓ src/lib/format.test.ts > formatPrice > formats whole rupees without decimals 102ms
 ✓ src/lib/format.test.ts > formatPrice > keeps paise when there are any 1ms
 ✓ src/lib/format.test.ts > formatPrice > shows free events as Free 0ms
 ✓ src/lib/format.test.ts > formatDateTime > formats in the given time zone 17ms
 ✓ src/lib/format.test.ts > availability > is available when plenty of seats are left 3ms
 ✓ src/lib/format.test.ts > availability > warns when only a few seats are left 0ms
 ✓ src/lib/format.test.ts > availability > is sold out with no seats 0ms
 ✓ src/lib/format.test.ts > availability > is started once the start time is reached, even with seats left 1ms
 ✓ src/lib/format.test.ts > maxTicketsPerBooking > is capped at 10 0ms
 ✓ src/lib/format.test.ts > maxTicketsPerBooking > never exceeds the seats left 0ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 149ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 370ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is clicked 77ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets are added 318ms
 ✓ src/components/EventForm.test.tsx > EventForm > asks for a date and a price instead of sending empty values 443ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 22ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking once the event has started 17ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not allow more tickets than seats left or fewer than one 74ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen number of tickets 72ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > retries with the same idempotency key, so a lost response cannot book twice 66ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > uses a new key when the ticket count changes, since that is a different booking 77ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the error from the server when booking fails 29ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > closes on Cancel 20ms
 ✓ src/components/EventForm.test.tsx > EventForm > submits the entered values for a new event 387ms
 Test Files  5 passed (5)
      Tests  31 passed (31)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   33.15 |    38.36 |   20.52 |   32.92 |                   
 src               |       0 |      100 |       0 |       0 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 13                
 src/api           |   53.73 |    73.17 |   15.62 |   55.35 |                   
  client.ts        |   94.59 |     90.9 |    62.5 |   96.77 | 20                
  endpoints.ts     |       0 |        0 |       0 |       0 | 11-67             
 src/auth          |       0 |        0 |       0 |       0 |                   
  AuthContext.tsx  |       0 |        0 |       0 |       0 | 23-69             
  RequireAuth.tsx  |       0 |        0 |       0 |       0 | 7-13              
 src/components    |   54.83 |    56.32 |      42 |   57.14 |                   
  ...ingDialog.tsx |   90.47 |       90 |   71.42 |   94.44 | 60                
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
Statements   : 33.15% ( 124/374 )
Branches     : 38.36% ( 94/245 )
Functions    : 20.52% ( 31/151 )
Lines        : 32.92% ( 108/328 )
================================================================================
```
