// @ts-nocheck
// Sharp-only note names (no flats)
const SHARP_NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const SCALES = {
  minor_pentatonic: {
    label: "Minor Pentatonic",
    intervals: [0, 3, 5, 7, 10]
  },
  major_pentatonic: {
    label: "Major Pentatonic",
    intervals: [0, 2, 4, 7, 9]
  },
  major: {
    label: "Major (Ionian)",
    intervals: [0, 2, 4, 5, 7, 9, 11]
  },
  natural_minor: {
    label: "Natural Minor (Aeolian)",
    intervals: [0, 2, 3, 5, 7, 8, 10]
  },
  blues: {
    label: "Blues Scale",
    intervals: [0, 3, 5, 6, 7, 10]
  }
};

// Standard tuning high-to-low display order: E4, B3, G3, D3, A2, E2
const GUITAR_STRINGS = [
  { label: "e", midi: 64 },
  { label: "B", midi: 59 },
  { label: "G", midi: 55 },
  { label: "D", midi: 50 },
  { label: "A", midi: 45 },
  { label: "E", midi: 40 }
];

const PRESET_RIFFS = [
  {
    id: "am-groove",
    title: "A Minor Pentatonic Groove",
    root: "A",
    scale: "minor_pentatonic",
    bpm: 90,
    laneA: [
      { stringIndex: 0, fret: 5 },
      { stringIndex: 0, fret: 8 },
      { stringIndex: 1, fret: 5 },
      { stringIndex: 1, fret: 8 },
      { stringIndex: 2, fret: 5 },
      { stringIndex: 2, fret: 7 },
      { stringIndex: 3, fret: 5 },
      { stringIndex: 3, fret: 7 }
    ],
    laneB: [
      { stringIndex: 4, fret: 0 },
      { stringIndex: 4, fret: 0 },
      { stringIndex: 3, fret: 2 },
      { stringIndex: 3, fret: 2 },
      { stringIndex: 4, fret: 0 },
      { stringIndex: 4, fret: 3 },
      { stringIndex: 5, fret: 0 },
      { stringIndex: 5, fret: 3 }
    ]
  },
  {
    id: "g-major-run",
    title: "G Major Warmup Run",
    root: "G",
    scale: "major_pentatonic",
    bpm: 100,
    laneA: [
      { stringIndex: 5, fret: 3 },
      { stringIndex: 5, fret: 5 },
      { stringIndex: 4, fret: 2 },
      { stringIndex: 4, fret: 5 },
      { stringIndex: 3, fret: 2 },
      { stringIndex: 3, fret: 5 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 2, fret: 4 }
    ],
    laneB: [
      { stringIndex: 5, fret: 3 },
      { stringIndex: 4, fret: 5 },
      { stringIndex: 5, fret: 3 },
      { stringIndex: 4, fret: 5 },
      { stringIndex: 3, fret: 5 },
      { stringIndex: 2, fret: 4 },
      { stringIndex: 3, fret: 5 },
      { stringIndex: 4, fret: 5 }
    ]
  },
  {
    id: "e-blues-turnaround",
    title: "E Blues Turnaround",
    root: "E",
    scale: "blues",
    bpm: 84,
    laneA: [
      { stringIndex: 0, fret: 0 },
      { stringIndex: 0, fret: 3 },
      { stringIndex: 1, fret: 0 },
      { stringIndex: 1, fret: 3 },
      { stringIndex: 2, fret: 0 },
      { stringIndex: 2, fret: 1 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 2 }
    ],
    laneB: [
      { stringIndex: 5, fret: 0 },
      { stringIndex: 5, fret: 0 },
      { stringIndex: 4, fret: 2 },
      { stringIndex: 4, fret: 2 },
      { stringIndex: 5, fret: 0 },
      { stringIndex: 5, fret: 3 },
      { stringIndex: 4, fret: 2 },
      { stringIndex: 5, fret: 0 }
    ]
  }
];

const STORAGE_KEY = "tab_and_scale_lab_saved_v5";

function cloneSteps(steps) {
  return JSON.parse(JSON.stringify(steps || []));
}

const state = {
  root: "A",
  scale: "minor_pentatonic",
  bpm: 90,
  activeRiffTitle: PRESET_RIFFS[0].title,
  laneA: cloneSteps(PRESET_RIFFS[0].laneA),
  laneB: cloneSteps(PRESET_RIFFS[0].laneB),
  currentStep: 0,
  isPlaying: false,
  timerId: null,
  audioCtx: null
};

const els = {
  rootSelect: document.getElementById("rootSelect"),
  scaleSelect: document.getElementById("scaleSelect"),
  riffSelect: document.getElementById("riffSelect"),
  bpmInput: document.getElementById("bpmInput"),
  playBtn: document.getElementById("playBtn"),
  stopBtn: document.getElementById("stopBtn"),
  saveTabBtn: document.getElementById("saveTabBtn"),
  activeRiffTitle: document.getElementById("activeRiffTitle"),
  scaleNotesList: document.getElementById("scaleNotesList"),
  tabLaneA: document.getElementById("tabLaneA"),
  tabLaneB: document.getElementById("tabLaneB"),
  fretboardGrid: document.getElementById("fretboardGrid"),
  savedTabsList: document.getElementById("savedTabsList"),
  savedCountBadge: document.getElementById("savedCountBadge"),
  pwaIcon192: document.getElementById("pwaIcon192"),
  pwaIcon512: document.getElementById("pwaIcon512"),
  download192Btn: document.getElementById("download192Btn"),
  download512Btn: document.getElementById("download512Btn"),
  downloadBothIconsBtn: document.getElementById("downloadBothIconsBtn")
};

function noteFromMidi(midi) {
  return SHARP_NOTES[((midi % 12) + 12) % 12];
}

function getScaleNotes(root, scaleKey) {
  const rootIdx = SHARP_NOTES.indexOf(root);
  const scaleObj = SCALES[scaleKey] || SCALES.minor_pentatonic;
  const safeRootIdx = rootIdx >= 0 ? rootIdx : 9;
  return scaleObj.intervals.map((semitone) => SHARP_NOTES[(safeRootIdx + semitone) % 12]);
}

function playTone(midi, durationSec = 0.25, gainPeak = 0.12) {
  try {
    if (!state.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        state.audioCtx = new AudioContextClass();
      }
    }
    if (!state.audioCtx) return;
    if (state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }

    const now = state.audioCtx.currentTime;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch (err) {
    console.warn("Audio playback skipped:", err);
  }
}

function populateSelectors() {
  if (els.rootSelect) {
    els.rootSelect.innerHTML = SHARP_NOTES.map(
      (n) => `<option value="${n}">${n}</option>`
    ).join("");
  }

  if (els.scaleSelect) {
    els.scaleSelect.innerHTML = Object.entries(SCALES)
      .map(([key, obj]) => `<option value="${key}">${obj.label}</option>`)
      .join("");
  }

  if (els.riffSelect) {
    els.riffSelect.innerHTML = PRESET_RIFFS.map(
      (r) => `<option value="${r.id}">${r.title}</option>`
    ).join("");
  }

  syncControlsFromState();
}

function syncControlsFromState() {
  if (els.rootSelect) els.rootSelect.value = state.root;
  if (els.scaleSelect) els.scaleSelect.value = state.scale;
  if (els.bpmInput) els.bpmInput.value = String(state.bpm);
  if (els.activeRiffTitle) els.activeRiffTitle.textContent = state.activeRiffTitle;
}

function renderScaleNotes() {
  if (!els.scaleNotesList) return;
  const notes = getScaleNotes(state.root, state.scale);
  els.scaleNotesList.innerHTML = notes
    .map((n, idx) => `<span class="note-chip ${idx === 0 ? "root-chip" : ""}">${n}</span>`)
    .join("");
}

function renderLane(container, steps) {
  if (!container) return;
  const stepCount = Math.max(steps.length, 8);
  container.innerHTML = "";

  for (let i = 0; i < stepCount; i++) {
    const step = steps[i] || { stringIndex: 0, fret: 0 };
    const strObj = GUITAR_STRINGS[step.stringIndex] || GUITAR_STRINGS[0];
    const midi = strObj.midi + step.fret;
    const noteName = noteFromMidi(midi);
    const isActive = state.currentStep === i;

    const cell = document.createElement("div");
    cell.className = `step-cell ${isActive ? "active-step" : ""}`;
    cell.dataset.step = String(i);
    cell.innerHTML = `
      <span class="jump-circle" aria-hidden="true"></span>
      <span class="fret-num">${strObj.label}${step.fret}</span>
      <span class="note-lbl">${noteName}</span>
    `;

    cell.addEventListener("click", () => {
      state.currentStep = i;
      updateActiveStepVisuals(true);
    });

    container.appendChild(cell);
  }
}

function updateActiveStepVisuals(triggerAudio = false) {
  const lanes = [els.tabLaneA, els.tabLaneB];

  lanes.forEach((el) => {
    if (!el) return;
    const cells = el.querySelectorAll(".step-cell");
    cells.forEach((cell) => {
      const idx = Number(cell.dataset.step);
      cell.classList.toggle("active-step", idx === state.currentStep);
    });
  });

  if (triggerAudio) {
    const stepA = state.laneA[state.currentStep];
    const stepB = state.laneB[state.currentStep];
    if (stepA) {
      const strA = GUITAR_STRINGS[stepA.stringIndex] || GUITAR_STRINGS[0];
      playTone(strA.midi + stepA.fret, 0.28, 0.13);
    }
    if (stepB) {
      const strB = GUITAR_STRINGS[stepB.stringIndex] || GUITAR_STRINGS[5];
      playTone(strB.midi + stepB.fret, 0.28, 0.08);
    }
  }

  renderFretboard();
}

function renderFretboard() {
  if (!els.fretboardGrid) return;
  const scaleSet = new Set(getScaleNotes(state.root, state.scale));
  const stepA = state.laneA[state.currentStep];
  const stepB = state.laneB[state.currentStep];

  els.fretboardGrid.innerHTML = "";

  GUITAR_STRINGS.forEach((strObj, sIdx) => {
    const row = document.createElement("div");
    row.className = "string-row";

    const label = document.createElement("div");
    label.className = "string-name";
    label.textContent = strObj.label;
    row.appendChild(label);

    for (let fret = 0; fret <= 12; fret++) {
      const midi = strObj.midi + fret;
      const noteName = noteFromMidi(midi);
      const inScale = scaleSet.has(noteName);
      const isCurrentStepNote =
        (stepA && stepA.stringIndex === sIdx && stepA.fret === fret) ||
        (stepB && stepB.stringIndex === sIdx && stepB.fret === fret);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `fret-btn ${inScale ? "in-scale" : ""} ${isCurrentStepNote ? "active-note" : ""}`;
      btn.textContent = `${fret}·${noteName}`;
      btn.title = `${strObj.label} string, fret ${fret} (${noteName})`;

      btn.addEventListener("click", () => {
        playTone(midi, 0.3, 0.14);
      });

      row.appendChild(btn);
    }

    els.fretboardGrid.appendChild(row);
  });
}

function startPlayback() {
  stopPlayback();
  state.isPlaying = true;
  const stepMs = Math.max(120, Math.round((60 / Math.max(40, state.bpm)) * 500));

  updateActiveStepVisuals(true);

  state.timerId = window.setInterval(() => {
    const totalSteps = Math.max(state.laneA.length, state.laneB.length, 8);
    state.currentStep = (state.currentStep + 1) % totalSteps;
    updateActiveStepVisuals(true);
  }, stepMs);
}

function stopPlayback() {
  state.isPlaying = false;
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function getSavedTabs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setSavedTabs(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
  }
}

function renderSavedTabs() {
  if (!els.savedTabsList || !els.savedCountBadge) return;
  const items = getSavedTabs();
  els.savedCountBadge.textContent = `${items.length} Saved`;

  if (!items.length) {
    els.savedTabsList.innerHTML = `<p class="muted-copy">No saved tabs yet. Click <strong>Save Tab</strong> in Practice Studio.</p>`;
    return;
  }

  els.savedTabsList.innerHTML = "";
  items.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "saved-card";
    card.innerHTML = `
      <strong>${item.title}</strong>
      <span class="hint">Key: ${item.root} ${SCALES[item.scale]?.label || item.scale} • ${item.bpm} BPM</span>
      <div class="saved-card-actions">
        <button class="btn primary load-saved-btn" data-index="${index}" type="button">Load</button>
        <button class="btn secondary delete-saved-btn" data-index="${index}" type="button">Delete</button>
      </div>
    `;

    card.querySelector(".load-saved-btn").addEventListener("click", () => {
      stopPlayback();
      state.root = item.root;
      state.scale = item.scale;
      state.bpm = item.bpm;
      state.activeRiffTitle = item.title;
      state.laneA = cloneSteps(item.laneA);
      state.laneB = cloneSteps(item.laneB);
      state.currentStep = 0;
      syncControlsFromState();
      renderAll();
      switchView("studio");
    });

    card.querySelector(".delete-saved-btn").addEventListener("click", () => {
      const updated = getSavedTabs().filter((_, i) => i !== index);
      setSavedTabs(updated);
      renderSavedTabs();
    });

    els.savedTabsList.appendChild(card);
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawPwaIcon(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const s = canvas.width;
  const r = s * 0.2;

  ctx.clearRect(0, 0, s, s);

  drawRoundedRectPath(ctx, 0, 0, s, s, r);
  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, "#1d222e");
  grad.addColorStop(1, "#0d0f14");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(2, s * 0.02);
  ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
  ctx.stroke();

  const pad = s * 0.2;
  const boxW = s - pad * 2;
  const boxH = s * 0.42;
  const boxY = s * 0.16;

  drawRoundedRectPath(ctx, pad, boxY, boxW, boxH, s * 0.04);
  ctx.fillStyle = "#26221b";
  ctx.fill();

  ctx.strokeStyle = "#d4d4d8";
  ctx.lineWidth = Math.max(2, s * 0.012);
  for (let f = 1; f <= 3; f++) {
    const fx = pad + (boxW / 4) * f;
    ctx.beginPath();
    ctx.moveTo(fx, boxY);
    ctx.lineTo(fx, boxY + boxH);
    ctx.stroke();
  }

  for (let st = 0; st < 4; st++) {
    const sy = boxY + (boxH / 5) * (st + 1);
    ctx.beginPath();
    ctx.moveTo(pad, sy);
    ctx.lineTo(pad + boxW, sy);
    ctx.strokeStyle = st % 2 === 0 ? "#fbbf24" : "#e5e7eb";
    ctx.lineWidth = Math.max(1.5, s * (0.006 + st * 0.002));
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(pad + boxW * 0.625, boxY + boxH * 0.4, s * 0.045, 0, Math.PI * 2);
  ctx.fillStyle = "#f59e0b";
  ctx.fill();

  ctx.fillStyle = "#f9fafb";
  ctx.font = `800 ${Math.round(s * 0.15)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("T&S", s / 2, s * 0.78);
}

function downloadCanvasPng(canvas, filename) {
  if (!canvas) return;
  drawPwaIcon(canvas);
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function switchView(viewName) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const active = btn.dataset.view === viewName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll(".view").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  if (viewName === "saved") {
    drawPwaIcon(els.pwaIcon192);
    drawPwaIcon(els.pwaIcon512);
    renderSavedTabs();
  }
}

function bindEvents() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  if (els.rootSelect) {
    els.rootSelect.addEventListener("change", (e) => {
      state.root = e.target.value;
      renderScaleNotes();
      renderFretboard();
    });
  }

  if (els.scaleSelect) {
    els.scaleSelect.addEventListener("change", (e) => {
      state.scale = e.target.value;
      renderScaleNotes();
      renderFretboard();
    });
  }

  if (els.riffSelect) {
    els.riffSelect.addEventListener("change", (e) => {
      const found = PRESET_RIFFS.find((r) => r.id === e.target.value);
      if (!found) return;
      stopPlayback();
      state.root = found.root;
      state.scale = found.scale;
      state.bpm = found.bpm;
      state.activeRiffTitle = found.title;
      state.laneA = cloneSteps(found.laneA);
      state.laneB = cloneSteps(found.laneB);
      state.currentStep = 0;
      syncControlsFromState();
      renderAll();
    });
  }

  if (els.bpmInput) {
    els.bpmInput.addEventListener("change", (e) => {
      const val = Math.min(240, Math.max(40, Number(e.target.value) || 90));
      state.bpm = val;
      els.bpmInput.value = String(val);
      if (state.isPlaying) {
        startPlayback();
      }
    });
  }

  if (els.playBtn) els.playBtn.addEventListener("click", startPlayback);
  if (els.stopBtn) els.stopBtn.addEventListener("click", stopPlayback);

  if (els.saveTabBtn) {
    els.saveTabBtn.addEventListener("click", () => {
      const items = getSavedTabs();
      items.unshift({
        title: `${state.activeRiffTitle} (${state.root})`,
        root: state.root,
        scale: state.scale,
        bpm: state.bpm,
        laneA: cloneSteps(state.laneA),
        laneB: cloneSteps(state.laneB)
      });
      setSavedTabs(items);
      renderSavedTabs();
      alert("Saved tab to local storage!");
    });
  }

  if (els.download192Btn) {
    els.download192Btn.addEventListener("click", () => {
      downloadCanvasPng(els.pwaIcon192, "icon-192.png");
    });
  }

  if (els.download512Btn) {
    els.download512Btn.addEventListener("click", () => {
      downloadCanvasPng(els.pwaIcon512, "icon-512.png");
    });
  }

  if (els.downloadBothIconsBtn) {
    els.downloadBothIconsBtn.addEventListener("click", () => {
      downloadCanvasPng(els.pwaIcon192, "icon-192.png");
      setTimeout(() => {
        downloadCanvasPng(els.pwaIcon512, "icon-512.png");
      }, 250);
    });
  }
}

function renderAll() {
  renderScaleNotes();
  renderLane(els.tabLaneA, state.laneA);
  renderLane(els.tabLaneB, state.laneB);
  renderFretboard();
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("Service worker registration failed:", err);
      });
    });
  }
}

function initApp() {
  populateSelectors();
  bindEvents();
  drawPwaIcon(els.pwaIcon192);
  drawPwaIcon(els.pwaIcon512);
  renderAll();
  renderSavedTabs();
  registerServiceWorker();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
