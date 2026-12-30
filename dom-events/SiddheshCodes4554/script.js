const keycap = document.getElementById("keycap");
const keyLabel = document.getElementById("keyLabel");
const eventKeyEl = document.getElementById("eventKey");
const eventCodeEl = document.getElementById("eventCode");
const eventLocationEl = document.getElementById("eventLocation");
const eventRepeatEl = document.getElementById("eventRepeat");
const historyList = document.getElementById("historyList");
const clearBtn = document.getElementById("clearBtn");

const modifierEls = {
  Shift: document.getElementById("modShift"),
  Control: document.getElementById("modControl"),
  Alt: document.getElementById("modAlt"),
  Meta: document.getElementById("modMeta"),
};

const LOCATION_LABELS = {
  0: "Standard (0)",
  1: "Left (1)",
  2: "Right (2)",
  3: "Numpad (3)",
};

const MAX_HISTORY = 5;
let history = [];

function formatKey(key) {
  if (key === " ") return "Space";
  if (key === "ArrowUp") return "↑ ArrowUp";
  if (key === "ArrowDown") return "↓ ArrowDown";
  if (key === "ArrowLeft") return "← ArrowLeft";
  if (key === "ArrowRight") return "→ ArrowRight";
  return key || "Unknown";
}

function updateModifiers(event) {
  modifierEls.Shift.classList.toggle("is-active", Boolean(event.shiftKey));
  modifierEls.Control.classList.toggle("is-active", Boolean(event.ctrlKey));
  modifierEls.Alt.classList.toggle("is-active", Boolean(event.altKey));
  modifierEls.Meta.classList.toggle("is-active", Boolean(event.metaKey));
}

function clearModifiers() {
  Object.values(modifierEls).forEach((el) => el.classList.remove("is-active"));
}

function renderHistory() {
  historyList.textContent = "";

  if (history.length === 0) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "No keys pressed yet.";
    historyList.appendChild(empty);
    return;
  }

  history.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const keySpan = document.createElement("span");
    keySpan.className = "history-key";
    keySpan.textContent = entry.key;

    const codeSpan = document.createElement("span");
    codeSpan.className = "history-code";
    codeSpan.textContent = entry.code;

    item.appendChild(keySpan);
    item.appendChild(codeSpan);
    historyList.appendChild(item);
  });
}

function handleKeyDown(event) {
  const displayKey = formatKey(event.key);
  const displayCode = event.code || "—";

  keyLabel.textContent = displayKey;
  eventKeyEl.textContent = event.key === " " ? '" " (Space)' : displayKey;
  eventCodeEl.textContent = displayCode;
  eventLocationEl.textContent = LOCATION_LABELS[event.location] || String(event.location ?? "—");
  eventRepeatEl.textContent = String(Boolean(event.repeat));

  keycap.classList.add("is-pressed");
  updateModifiers(event);

  if (!event.repeat) {
    history.unshift({ key: displayKey, code: displayCode });
    if (history.length > MAX_HISTORY) {
      history = history.slice(0, MAX_HISTORY);
    }
    renderHistory();
  }
}

function handleKeyUp(event) {
  keycap.classList.remove("is-pressed");
  updateModifiers(event);
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  keycap.classList.remove("is-pressed");
  clearModifiers();
});

clearBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
});
