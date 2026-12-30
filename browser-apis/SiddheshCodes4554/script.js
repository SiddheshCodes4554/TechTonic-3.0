const synth = window.speechSynthesis;

const textInput = document.getElementById("textInput");
const charCount = document.getElementById("charCount");
const voiceSelect = document.getElementById("voiceSelect");
const rateRange = document.getElementById("rateRange");
const rateValue = document.getElementById("rateValue");
const pitchRange = document.getElementById("pitchRange");
const pitchValue = document.getElementById("pitchValue");
const volumeRange = document.getElementById("volumeRange");
const volumeValue = document.getElementById("volumeValue");
const speakBtn = document.getElementById("speakBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");
const feedback = document.getElementById("feedback");
const statusBadge = document.getElementById("statusBadge");
const statusText = document.getElementById("statusText");
const wave = document.getElementById("wave");
const unsupportedNotice = document.getElementById("unsupportedNotice");

let voices = [];

function setStatus(state) {
  statusBadge.classList.remove("is-speaking", "is-paused");
  wave.classList.remove("is-active");

  if (state === "speaking") {
    statusBadge.classList.add("is-speaking");
    statusText.textContent = "Speaking";
    wave.classList.add("is-active");
    pauseBtn.disabled = false;
    pauseBtn.textContent = "Pause";
    stopBtn.disabled = false;
  } else if (state === "paused") {
    statusBadge.classList.add("is-paused");
    statusText.textContent = "Paused";
    pauseBtn.disabled = false;
    pauseBtn.textContent = "Resume";
    stopBtn.disabled = false;
  } else {
    statusText.textContent = "Ready";
    pauseBtn.disabled = true;
    pauseBtn.textContent = "Pause";
    stopBtn.disabled = true;
  }
}

function updateCharCount() {
  charCount.textContent = `${textInput.value.length} chars`;
}

function updateSliderReadouts() {
  rateValue.textContent = `${Number(rateRange.value).toFixed(1)}×`;
  pitchValue.textContent = Number(pitchRange.value).toFixed(1);
  volumeValue.textContent = `${Math.round(Number(volumeRange.value) * 100)}%`;
}

function populateVoices() {
  if (!synth) return;
  voices = synth.getVoices().slice().sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  voiceSelect.textContent = "";

  if (voices.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Default system voice";
    voiceSelect.appendChild(opt);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " — default" : ""}`;
    if (voice.default) {
      option.selected = true;
    }
    voiceSelect.appendChild(option);
  });
}

function speakText() {
  if (!synth) return;

  const text = textInput.value.trim();
  if (!text) {
    feedback.textContent = "Please enter some text before clicking Speak.";
    textInput.focus();
    return;
  }

  feedback.textContent = "";
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedIndex = Number(voiceSelect.value);
  if (Number.isInteger(selectedIndex) && voices[selectedIndex]) {
    utterance.voice = voices[selectedIndex];
  }

  utterance.rate = Number(rateRange.value);
  utterance.pitch = Number(pitchRange.value);
  utterance.volume = Number(volumeRange.value);

  utterance.onstart = () => setStatus("speaking");
  utterance.onpause = () => setStatus("paused");
  utterance.onresume = () => setStatus("speaking");
  utterance.onend = () => setStatus("ready");
  utterance.onerror = (event) => {
    if (event.error !== "interrupted" && event.error !== "canceled") {
      feedback.textContent = `Speech error: ${event.error}`;
    }
    setStatus("ready");
  };

  synth.speak(utterance);
}

function togglePauseResume() {
  if (!synth) return;
  if (synth.speaking && !synth.paused) {
    synth.pause();
    setStatus("paused");
  } else if (synth.paused) {
    synth.resume();
    setStatus("speaking");
  }
}

function stopSpeech() {
  if (!synth) return;
  synth.cancel();
  setStatus("ready");
}

if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
  unsupportedNotice.classList.remove("is-hidden");
  speakBtn.disabled = true;
} else {
  populateVoices();
  if (typeof synth.onvoiceschanged !== "undefined") {
    synth.onvoiceschanged = populateVoices;
  }
}

textInput.addEventListener("input", () => {
  updateCharCount();
  if (feedback.textContent && textInput.value.trim()) {
    feedback.textContent = "";
  }
});

rateRange.addEventListener("input", updateSliderReadouts);
pitchRange.addEventListener("input", updateSliderReadouts);
volumeRange.addEventListener("input", updateSliderReadouts);

speakBtn.addEventListener("click", speakText);
pauseBtn.addEventListener("click", togglePauseResume);
stopBtn.addEventListener("click", stopSpeech);

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    textInput.value = chip.dataset.text || "";
    updateCharCount();
    feedback.textContent = "";
  });
});

updateCharCount();
updateSliderReadouts();
setStatus("ready");
