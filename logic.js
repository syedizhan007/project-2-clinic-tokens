function createClinic({ limit = 20, tokens = [] } = {}) {
  let nextToken = 1;
  for (const t of tokens) {
    if (t.token >= nextToken) {
      nextToken = t.token + 1;
    }
  }

  function getTokens() {
    return tokens.map(t => ({ ...t }));
  }

  function book({ name, phone }) {
    if (!name || !name.trim()) {
      return { ok: false, error: "Name is required" };
    }
    if (!phone || !phone.trim()) {
      return { ok: false, error: "Phone is required" };
    }

    const trimmedPhone = phone.trim();

    // R2: Check if phone already has a waiting token
    const waitingForPhone = tokens.find(t => t.phone === trimmedPhone && t.status === "waiting");
    if (waitingForPhone) {
      return { ok: false, error: "Phone already has a waiting token" };
    }

    // R3: Count waiting + called tokens for daily limit
    const activeCount = tokens.filter(t => t.status === "waiting" || t.status === "called").length;
    if (activeCount >= limit) {
      return { ok: false, error: "Daily limit reached" };
    }

    const token = nextToken;
    nextToken += 1;
    tokens.push({ token, name: name.trim(), phone: trimmedPhone, status: "waiting" });
    return { ok: true, token };
  }

  function cancel(token) {
    const t = tokens.find(x => x.token === token);
    if (!t) {
      return { ok: false, error: "Token not found" };
    }
    if (t.status !== "waiting") {
      return { ok: false, error: "Only waiting tokens can be cancelled" };
    }
    t.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    const waitingTokens = tokens.filter(t => t.status === "waiting");
    if (waitingTokens.length === 0) {
      return { ok: false, error: "No waiting patients" };
    }
    const next = waitingTokens.reduce((min, t) => t.token < min.token ? t : min);
    next.status = "called";
    return { ok: true, token: next.token };
  }

  return { book, cancel, callNext, getTokens };
}