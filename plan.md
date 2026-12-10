# plan.md: HOW we will build it

## Files
(Plain `<script>` tags only, no build step. `logic.js` never touches the page or localStorage.)

- **index.html**: the page. Loads `logic.js`, `ui.js`, and the CSS (inline or in index.html). Contains the heading, the booking form (name, phone), buttons (Book, Cancel token, Call next), a token list area, and a status message area. Serves as the manual-test page.
- **logic.js**: the rules only. Contains `createClinic({ limit, tokens })` plus the returned `book`, `cancel`, `callNext`, and `getTokens` functions. No `document`, `window`, `alert()`, `prompt()`, `confirm()`, or `localStorage` usage. Pure and deterministic.
- **ui.js**: the buttons and the localStorage persistence. Builds the event handlers that call the logic functions, renders the token list and status messages, and reads/writes localStorage (load on start, save after each successful mutation). Must not contain business rules.
- **tests.html**: the automated test page. Loads `test-tool.js`, `logic.js`, `tests.js`, then calls `showResults()`. Do not change this file.
- **tests.js**: contains the given tests T1–T8 (do not change them) plus our own added edge-case tests (added at the bottom). Uses helpers from test-tool.js.
- **test-tool.js**: test helpers only (do not change). Provides `test(name, fn)`, `equal(got, expected, what)`, `accepted(r, what)`, `refused(r, what)`, `esc(s)`, and `showResults()`; collects pass/fail results and writes them into the `#out` div.

## Data
- Tokens are stored as an array of objects in memory: `{ token: 1, name, phone, status: "waiting" }` (status is one of `"waiting"`, `"called"`, `"cancelled"`). Token numbers are sequential: next token number starts at 1 and increases by 1; a token number is never reused, even if the token is cancelled.
- `createClinic({ limit, tokens })` accepts an optional limit (default `20`) and optional saved data (`tokens`). A clinic state in memory is `{ limit, tokens, nextToken }` where `nextToken` is the next number to hand out.
- The daily limit counts `waiting` + `called` tokens; `cancelled` tokens do not count (R3). A new booking is refused when that count equals the limit.
- Persistence: `ui.js` is responsible for saving/loading via `localStorage`. The saved data (tokens array plus limit, if customized) is stored under one key, e.g. `clinicTokens`, and loaded into `createClinic` via the `tokens` argument on startup. Only `ui.js` touches localStorage; logic.js only sees in-memory data.
- Refusals never mutate state: checks happen before any change, so a refused `book`, `cancel`, or `callNext` leaves tokens and `nextToken` unchanged.

## Functions
- `createClinic({ limit, tokens })`: creates a clinic. `limit` defaults to 20; `tokens` is optional saved data (array of token objects). Returns `{ book, cancel, callNext, getTokens }`.
- `book({ name, phone })` enforces R1–R3:
  - R1: refuse (missing/blank name or phone) with `{ ok: false, error: "..." }`; on success assign the next sequential token number and return `{ ok: true, token: n }`.
  - R2: refuse if the phone already has a `waiting` token; a phone with a `called` or `cancelled` token can book again.
  - R3: count `waiting` + `called`; refuse if that count is at `limit`.
  - New token status is `"waiting"`. Refusal mutates nothing.
- `cancel(token)` enforces R4: only a `waiting` token can be cancelled. Refuse for a nonexistent token, a token already `cancelled`, or a token already `called`; on success set status to `"cancelled"` and return `{ ok: true }`. Token numbers are never reused.
- `callNext()` enforces R5: if there is no `waiting` token, refuse with `{ ok: false, error: "..." }` (R6, no change). Otherwise pick the lowest-numbered `waiting` token and set its status to `"called"`; return `{ ok: true, token: n }`.
- `getTokens()` returns the list of token objects (copy-like; safe to read without mutating): `[{ token, name, phone, status }]`.
- All refusals return `{ ok: false, error: "clear message" }` and leave tokens and counters untouched. All acceptances return `{ ok: true, ... }` with the required payload (`token` for book/callNext, `{ ok: true }` for cancel).

## How we will test
- Automated: open `tests.html` in a browser. It runs T1–T8 (do not modify them) plus added edge-case tests appended at the bottom of tests.js, using only dummy names/phones like "Patient 1", "0300-1". Each edge case covers: blank/missing name or phone (R1), phone with two waiting tokens (R2), phone reusable after called/cancelled (R2 edge), limit reached with cancelled tokens not counting (R3 edge), cancel of nonexistent/called/already-cancelled token (R4 edge), callNext with empty/all-called/all-cancelled queue (R5/R6 edge), and no mutation on refusal (compare token list/counter before and after refused action).
- Helpers `accepted`/`refused` assert the ok/error contract from AGENTS.md.
- Manual browser checks on index.html: book patients, verify token numbers 1, 2, 3..., duplicate phone refused, limit reached refused (20 default), cancel a waiting token, cancel a called/cancelled/nonexistent token refused, call next (lowest waiting token called), book again after cancel (new sequential token), then reload the page (R7) and confirm all tokens/statuses persist; also verify refused actions show a clear message and change nothing.
- Per AGENTS.md rule: run tests.html (or report exact pass/fail results) after every code or test change before moving to the next task.
