const STORAGE_KEY = "clinicTokens";

let currentLimit = 20;

function loadClinic() {
  const saved = localStorage.getItem(STORAGE_KEY);
  let tokens = [];
  let limit = 20;
  if (saved) {
    try {
      const data = JSON.parse(saved);
      tokens = data.tokens || [];
      limit = data.limit || 20;
    } catch (e) {
      console.error("Failed to parse saved clinic data", e);
    }
  }
  currentLimit = limit;
  return createClinic({ limit, tokens });
}

function saveClinic(clinic) {
  const data = {
    limit: currentLimit,
    tokens: clinic.getTokens()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const clinic = loadClinic();

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const bookBtn = document.getElementById("book");
const cancelInput = document.getElementById("cancel-token");
const cancelBtn = document.getElementById("cancel");
const callNextBtn = document.getElementById("call-next");
const tokenList = document.getElementById("token-list");
const statusMsg = document.getElementById("status");

function render() {
  const tokens = clinic.getTokens();
  tokenList.innerHTML = "";
  for (const t of tokens) {
    const li = document.createElement("li");
    li.textContent = `Token ${t.token}: ${t.name} (${t.phone}) — ${t.status}`;
    tokenList.appendChild(li);
  }
}

function showStatus(msg, isError = false) {
  statusMsg.textContent = msg;
  statusMsg.style.color = isError ? "red" : "green";
  setTimeout(() => { statusMsg.textContent = ""; }, 3000);
}

bookBtn.addEventListener("click", () => {
  const name = nameInput.value;
  const phone = phoneInput.value;
  const result = clinic.book({ name, phone });
  if (result.ok) {
    saveClinic(clinic);
    render();
    showStatus(`Booked token ${result.token}`);
    nameInput.value = "";
    phoneInput.value = "";
  } else {
    showStatus(result.error, true);
  }
});

cancelBtn.addEventListener("click", () => {
  const token = parseInt(cancelInput.value, 10);
  if (isNaN(token)) {
    showStatus("Enter a valid token number", true);
    return;
  }
  const result = clinic.cancel(token);
  if (result.ok) {
    saveClinic(clinic);
    render();
    showStatus(`Token ${token} cancelled`);
    cancelInput.value = "";
  } else {
    showStatus(result.error, true);
  }
});

callNextBtn.addEventListener("click", () => {
  const result = clinic.callNext();
  if (result.ok) {
    saveClinic(clinic);
    render();
    showStatus(`Called token ${result.token}`);
  } else {
    showStatus(result.error, true);
  }
});

render();