# spec.md: WHAT we are building

## Goal
Solve desk crowding and turn arguments at a small clinic by providing a simple web page where patients get token numbers, tokens can be cancelled, the next patient can be called, and all token statuses remain clear for the day[cite: 2, 6].

## Features
- Book a token with patient name and phone number[cite: 2, 6].
- Cancel a waiting token[cite: 2, 6].
- Call the next waiting patient[cite: 2, 6].
- View all tokens for the day with their status (`waiting`, `called`, or `cancelled`) and daily count[cite: 1, 2, 6].
- Persist data across page refreshes via `localStorage` in `ui.js`[cite: 1, 2, 6].

## Rules
- R1: A booking requires both a name and a phone number; tokens start at `1` and increase by `1` (`1, 2, 3, ...`)[cite: 1, 2, 6].
- R2: One phone number cannot hold more than one `waiting` token at a time; once a patient's token is `called` or `cancelled`, they can book again[cite: 1, 2, 6].
- R3: Daily limit is `20` patients by default (configurable via `createClinic({ limit })`); `waiting` and `called` tokens count toward the limit, while `cancelled` tokens do not count[cite: 1, 2, 6].
- R4: Only a `waiting` token can be cancelled; a `called` or already `cancelled` token cannot be cancelled, and a cancelled token number is never reused[cite: 1, 2, 6].
- R5: "Call next" selects the lowest-numbered `waiting` token and marks its status as `called`[cite: 1, 2, 6].
- R6: If any action is refused—or if no patient is `waiting` when calling next—nothing changes and a clear error message is returned/shown[cite: 1, 2, 6].
- R7: Token data remains available after refreshing the page[cite: 1, 2, 6].

## Edge cases
- Missing or blank name or phone number -> refuse booking with a clear error message and do not issue a token[cite: 1, 2, 6].
- Same phone number already has a `waiting` token -> refuse booking and keep existing tokens unchanged[cite: 1, 2, 6].
- Same phone number previously had a `called` or `cancelled` token and no `waiting` token -> allow a new booking with the next sequential token number[cite: 1, 2, 6].
- Daily limit reached (`waiting` + `called` count equals `limit`, default `20`) -> refuse new booking even if some tokens were cancelled, unless count is below limit[cite: 1, 2, 6].
- Attempting to cancel a token that does not exist, is already `cancelled`, or is already `called` -> refuse and keep statuses unchanged[cite: 1, 2, 6].
- Calling next when no `waiting` tokens exist (empty queue, all `called`, or all `cancelled`) -> refuse and keep all token statuses unchanged[cite: 1, 2, 6].

## Not included
- Login / authentication[cite: 2, 6].
- SMS notifications[cite: 2, 6].
- Automatic new-day reset (single-day version only)[cite: 2, 6].
- Backend server, database, or build tools[cite: 1, 2, 6].

## Change log
- Version 1: first version[cite: 6]
