# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createClinic({ limit, tokens })` returns an object with the functions below. Both are optional. The normal limit is 20. `tokens` is saved data.
- `book({ name, phone })` returns `{ ok: true, token: 1 }`
- `cancel(token)` returns `{ ok: true }`
- `callNext()` returns `{ ok: true, token: 1 }`
- `getTokens()` returns a list like `[{ token: 1, name, phone, status: "waiting" }]`
- Status is "waiting", "called" or "cancelled"
- When something is refused, return `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
Write rules about HOW AI should work, not new features.
- Always run tests.html (or report exact test pass/fail results) after every code or test change before moving to the next task.
- Keep logic.js pure and deterministic: never use alert(), prompt(), confirm(), document, window, or localStorage inside logic.js.
- When any action is refused (R1–R6), return `{ ok: false, error: "..." }` without mutating existing tokens or counters.
- Use only made-up dummy names and fake phone numbers in tests, examples, and manual checks (never real personal details).
- Do not add extra features beyond spec.md unless spec.md, plan.md, and tasks.md are updated and approved first.