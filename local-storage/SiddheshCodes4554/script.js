const STORAGE_KEYS = {
  notes: "wd06_quick_notes_v1",
  theme: "wd06_theme_v1",
};

const VALID_COLORS = ["amber", "mint", "sky", "lavender", "rose"];

const noteForm = document.getElementById("noteForm");
const noteInput = document.getElementById("noteInput");
const notesGrid = document.getElementById("notesGrid");
const emptyState = document.getElementById("emptyState");
const noteCount = document.getElementById("noteCount");
const feedback = document.getElementById("feedback");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");
const swatches = Array.from(document.querySelectorAll(".swatch"));

let selectedColor = "amber";
let notes = loadNotes();

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.notes);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.text === "string" &&
        item.text.trim().length > 0
    ).map((item) => ({
      id: item.id,
      text: item.text,
      color: VALID_COLORS.includes(item.color) ? item.color : "amber",
      createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
    }));
  } catch {
    return [];
  }
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
  } catch {
    feedback.textContent = "Could not save to localStorage (storage may be full or disabled).";
  }
}

function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeLabel.textContent = isDark ? "Light" : "Dark";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(STORAGE_KEYS.theme, next);
  } catch {
    // Ignore storage write errors in restricted browsing modes
  }
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function renderNotes() {
  notesGrid.textContent = "";

  notes.forEach((note) => {
    const card = document.createElement("li");
    card.className = "note-card";
    card.dataset.color = note.color;

    const textEl = document.createElement("p");
    textEl.className = "note-text";
    textEl.textContent = note.text;

    const footer = document.createElement("div");
    footer.className = "note-footer";

    const timeEl = document.createElement("span");
    timeEl.textContent = formatTime(note.createdAt);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", "Delete note");
    deleteBtn.addEventListener("click", () => deleteNote(note.id));

    footer.appendChild(timeEl);
    footer.appendChild(deleteBtn);
    card.appendChild(textEl);
    card.appendChild(footer);
    notesGrid.appendChild(card);
  });

  const total = notes.length;
  noteCount.textContent = `${total} ${total === 1 ? "note" : "notes"}`;
  emptyState.classList.toggle("is-hidden", total > 0);
}

function addNote(rawText) {
  const cleaned = rawText.trim();
  if (!cleaned) {
    feedback.textContent = "Please write something before adding a note.";
    noteInput.focus();
    return;
  }

  feedback.textContent = "";
  const newNote = {
    id: createId(),
    text: cleaned,
    color: selectedColor,
    createdAt: Date.now(),
  };

  notes.unshift(newNote);
  saveNotes();
  renderNotes();
  noteInput.value = "";
  noteInput.focus();
}

function deleteNote(id) {
  notes = notes.filter((note) => note.id !== id);
  saveNotes();
  renderNotes();
}

swatches.forEach((swatch) => {
  swatch.addEventListener("click", () => {
    selectedColor = swatch.dataset.color;
    swatches.forEach((btn) => btn.classList.toggle("is-active", btn === swatch));
  });
});

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addNote(noteInput.value);
});

noteInput.addEventListener("input", () => {
  if (feedback.textContent && noteInput.value.trim().length > 0) {
    feedback.textContent = "";
  }
});

noteInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    addNote(noteInput.value);
  }
});

themeToggle.addEventListener("click", toggleTheme);

// Initialize theme and notes from localStorage on page load
applyTheme(loadTheme());
renderNotes();
