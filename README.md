# Clinic Token System

A simple web page for a small clinic. Patients get token numbers, tokens can be cancelled, the next patient can be called, and all token statuses remain clear for the day. Token data persists across page refreshes via `localStorage`.

## Project overview

- Daily limit of **20 patients by default** (configurable via `createClinic({ limit })`).
- Token numbers are sequential: `1, 2, 3, ...` (a token number is never reused, even if the token is cancelled).
- One phone number cannot hold more than one `waiting` token at a time; once a patient's token is `called` or `cancelled`, they can book again.
- "Call next" selects the lowest-numbered `waiting` token and marks its status as `called`.
- Only a `waiting` token can be cancelled; `called` and `cancelled` tokens cannot be cancelled.
- Token statuses are `"waiting"`, `"called"`, or `"cancelled"`.
- All refusals return `{ ok: false, error: "..." }` and change nothing.

## Architecture & separation of concerns

Plain HTML, CSS and JavaScript only. No build step, no `type="module"` (normal `<script>` tags).

| File | Responsibility |
| --- | --- |
| `index.html` | The page: heading, booking form (name, phone), buttons (Book, Cancel token, Call next), token list area, status message area. Loads `logic.js` and `ui.js`. |
| `logic.js` | The rules only. Contains `createClinic({ limit, tokens })` plus the returned `book`, `cancel`, `callNext`, and `getTokens` functions. Pure and deterministic: it never touches the page, `window`, `localStorage`, `alert()`, `prompt()`, or `confirm()`. |
| `ui.js` | The buttons and localStorage persistence. Builds the event handlers that call the logic functions, renders the token list and status messages, and reads/writes localStorage (load on start, save after each successful mutation). Must not contain business rules. |
| `tests.html` | The automated test page. Loads `test-tool.js`, `logic.js`, `tests.js`, then calls `showResults()`. Do not change this file. |
| `test-tool.js` | Test helpers only (do not change). Provides `test`, `equal`, `accepted`, `refused`, `esc`, and `showResults()`. |
| `tests.js` | Contains the given tests T1–T8 (do not change them) plus added edge-case tests (appended at the bottom). |
| `spec.md`, `plan.md`, `tasks.md` | Project spec, plan, and task list. |

## Business rules summary (R1–R7)

- **R1**: A booking requires both a name and a phone number; tokens start at `1` and increase by `1`.
- **R2**: One phone number cannot hold more than one `waiting` token at a time; once a patient's token is `called` or `cancelled`, they can book again.
- **R3**: Daily limit is `20` by default (configurable via `createClinic({ limit })`); `waiting` and `called` tokens count toward the limit, while `cancelled` tokens do not count.
- **R4**: Only a `waiting` token can be cancelled; a `called` or already `cancelled` token cannot be cancelled, and a cancelled token number is never reused.
- **R5**: "Call next" selects the lowest-numbered `waiting` token and marks its status as `called`.
- **R6**: If any action is refused — or if no patient is `waiting` when calling next — nothing changes and a clear error message is returned.
- **R7**: Token data remains available after refreshing the page.

## How to run

### Run the app

Open `index.html` in a browser (no server needed). Use the booking form (name, phone) and the buttons:

- **Book** — issues the next sequential token number and shows it.
- **Cancel token** — cancels a waiting token by token number.
- **Call next** — calls the lowest-numbered waiting token.
- The token list and status messages show all tokens for the day.

### Run the tests

Open `tests.html` in a browser. It runs the given tests T1–T8 plus the added edge-case tests (T9–T23). All 23 of 23 tests pass.

## Notes

- Tests and examples use only made-up dummy names and fake phone numbers (e.g., "Patient 1", "0300-1"); never real personal details.
