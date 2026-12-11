// The 8 given tests. Do not change them. Add your own at the bottom.
function p(n) { return { name: "Patient " + n, phone: "0300-" + n }; }
function clinic(n) { const c = createClinic({ limit: 3 }); for (let i = 1; i <= n; i++) accepted(c.book(p(i)), "Booking " + i); return c; }
function statusOf(c, token) { const t = c.getTokens().find(x => x.token === token); return t ? t.status : "missing"; }

test("T1 (R1) The first patient gets token 1", () => {
  const r = clinic(0).book(p(1)); accepted(r); equal(r.token, 1, "Token");
});
test("T2 (R1) The second patient gets token 2", () => {
  const r = clinic(1).book(p(2)); accepted(r); equal(r.token, 2, "Token");
});
test("T3 (R2) The same phone cannot have two waiting tokens", () => {
  const c = clinic(1); refused(c.book(p(1))); equal(c.getTokens().length, 1, "Number of tokens");
});
test("T4 (R3) With a limit of 3, the fourth booking is refused", () => {
  const c = clinic(3); refused(c.book(p(4))); equal(c.getTokens().length, 3, "Number of tokens");
});
test("T5 (R4) Token 2 can be cancelled", () => {
  const c = clinic(3); accepted(c.cancel(2)); equal(statusOf(c, 2), "cancelled", "Status");
});
test("T6 (R3, R4) After token 2 is cancelled, the next booking gets token 4, not 2", () => {
  const c = clinic(3); refused(c.book(p(4)), "Booking when full"); c.cancel(2); const r = c.book(p(4)); accepted(r); equal(r.token, 4, "Token");
});
test("T7 (R5) Call next picks the lowest waiting token", () => {
  const c = clinic(3); c.cancel(1); const r = c.callNext(); accepted(r); equal(r.token, 2, "Token"); equal(statusOf(c, 2), "called", "Status");
});
test("T8 (R6) Nobody waiting gives a clear message", () => {
  refused(clinic(0).callNext());
});

// MY TESTS (write these after the client change)
// test("T9 (R8) ...", () => { ... });

// EDGE-CASE TESTS (appended)
test("T9 (R1 edge) Booking without a name is refused", () => {
  const c = createClinic();
  const r = c.book({ phone: "0300-1" });
  refused(r, "Booking without name");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T10 (R1 edge) Booking without a phone is refused", () => {
  const c = createClinic();
  const r = c.book({ name: "Patient 1" });
  refused(r, "Booking without phone");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T11 (R1 edge) Booking with a blank name is refused", () => {
  const c = createClinic();
  const r = c.book({ name: "   ", phone: "0300-1" });
  refused(r, "Booking with blank name");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T12 (R1 edge) Booking with a blank phone is refused", () => {
  const c = createClinic();
  const r = c.book({ name: "Patient 1", phone: "   " });
  refused(r, "Booking with blank phone");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T13 (R2 edge) A phone whose previous token is called can book again", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.callNext());
  const r = c.book(p(1));
  accepted(r);
  equal(r.token, 2, "Token");
});
test("T14 (R2 edge) A phone whose previous token is cancelled can book again", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.cancel(1));
  const r = c.book(p(1));
  accepted(r);
  equal(r.token, 2, "Token");
});
test("T15 (R3 edge) Cancelled tokens do not count toward the limit", () => {
  const c = createClinic({ limit: 2 });
  accepted(c.book(p(1)));
  accepted(c.book(p(2)));
  accepted(c.cancel(1));
  const r = c.book(p(3));
  accepted(r);
  equal(r.token, 3, "Token");
});
test("T16 (R4 edge) Cancelling a nonexistent token is refused", () => {
  const c = createClinic();
  const r = c.cancel(999);
  refused(r, "Cancel nonexistent token");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T17 (R4 edge) Cancelling an already-cancelled token is refused", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.cancel(1));
  const r = c.cancel(1);
  refused(r, "Cancel already cancelled token");
  equal(statusOf(c, 1), "cancelled", "Status");
});
test("T18 (R4 edge) Cancelling a called token is refused", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.book(p(2)));
  accepted(c.callNext());
  const r = c.cancel(1);
  refused(r, "Cancel called token");
  equal(statusOf(c, 1), "called", "Status");
});
test("T19 (R5/R6 edge) callNext is refused when all tokens are called", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.book(p(2)));
  accepted(c.callNext());
  accepted(c.callNext());
  const r = c.callNext();
  refused(r, "callNext with all called");
  equal(c.getTokens().length, 2, "Number of tokens");
});
test("T20 (R5/R6 edge) callNext is refused when all tokens are cancelled", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.cancel(1));
  const r = c.callNext();
  refused(r, "callNext with all cancelled");
  equal(c.getTokens().length, 1, "Number of tokens");
});
test("T21 (R6 edge) Refused book does not change token state", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  const before = JSON.stringify(c.getTokens());
  const r = c.book(p(1));
  refused(r, "Duplicate phone booking");
  const after = JSON.stringify(c.getTokens());
  equal(after, before, "Token list unchanged");
});
test("T22 (R6 edge) Refused cancel does not change token state", () => {
  const c = createClinic();
  accepted(c.book(p(1)));
  accepted(c.cancel(1));
  const before = JSON.stringify(c.getTokens());
  const r = c.cancel(1);
  refused(r, "Cancel already cancelled");
  const after = JSON.stringify(c.getTokens());
  equal(after, before, "Token list unchanged");
});
test("T23 (R6 edge) Refused callNext does not change token state", () => {
  const c = createClinic();
  const before = JSON.stringify(c.getTokens());
  const r = c.callNext();
  refused(r, "callNext with empty queue");
  const after = JSON.stringify(c.getTokens());
  equal(after, before, "Token list unchanged");
});
