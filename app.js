// @ts-nocheck
const SHARP_NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const SCALES = {
  major: { label: "Major (Ionian)", intervals: [0, 2, 4, 5, 7, 9, 11] },
  minor_pentatonic: { label: "Minor Pentatonic", intervals: [0, 3, 5, 7, 10] },
  major_pentatonic: { label: "Major Pentatonic", intervals: [0, 2, 4, 7, 9] },
  natural_minor: { label: "Natural Minor (Aeolian)", intervals: [0, 2, 3, 5, 7, 8, 10] },
  blues: { label: "Blues Scale", intervals: [0, 3, 5, 6, 7, 10] }
};

const TUNINGS = {
  standard: {
    label: "Standard (E A D G B e)",
    strings: [
      { name: "e", midi: 64 },
      { name: "B", midi: 59 },
      { name: "G", midi: 55 },
      { name: "D", midi: 50 },
      { name: "A", midi: 45 },
      { name: "E", midi: 40 }
    ]
  },
  drop_d: {
    label: "Drop D (D A D G B e)",
    strings: [
      { name: "e", midi: 64 },
      { name: "B", midi: 59 },
      { name: "G", midi: 55 },
      { name: "D", midi: 50 },
      { name: "A", midi: 45 },
      { name: "D", midi: 38 }
    ]
  },
  half_step_down: {
    label: "Half Step Down (D# G# C# F# A# D#)",
    strings: [
      { name: "D#", midi: 63 },
      { name: "A#", midi: 58 },
      { name: "F#", midi: 54 },
      { name: "C#", midi: 49 },
      { name: "G#", midi: 44 },
      { name: "D#", midi: 39 }
    ]
  }
};

const POSITIONS = {
  open_0_5: { label: "Open / Low (0-5)", minFret: 0, maxFret: 5 },
  mid_5_9: { label: "Mid Position (5-9)", minFret: 5, maxFret: 9 },
  high_9_12: { label: "Upper Position (9-12)", minFret: 9, maxFret: 12 }
};

const PRESET_LICKS = [
  {
    id: "a-maj-open-climb",
    title: "A Major Open Climb",
    root: "A",
    scale: "major",
    tuning: "standard",
    position: "open_0_5",
    bpm: 100,
    steps: [
      { stringIdx: 5, fret: 0 },
      { stringIdx: 5, fret: 2 },
      { stringIdx: 5, fret: 4 },
      { stringIdx: 5, fret: 5 },
      { stringIdx: 4, fret: 0 },
      { stringIdx: 4, fret: 2 },
      { stringIdx: 4, fret: 4 },
      { stringIdx: 3, fret: 0 },
      { stringIdx: 3, fret: 2 },
      { stringIdx: 3, fret: 4 },
      { stringIdx: 2, fret: 1 },
      { stringIdx: 2, fret: 2 },
      { stringIdx: 2, fret: 4 },
      { stringIdx: 1, fret: 2 },
      { stringIdx: 1, fret: 3 },
      { stringIdx: 1, fret: 5 },
      { stringIdx: 0, fret: 0 },
      { stringIdx: 0, fret: 2 },
      { stringIdx: 0, fret: 4 },
      { stringIdx: 0, fret: 5 }
    ]
  },
  {
    id: "am-pent-box",
    title: "A Minor Pentatonic Box",
    root: "A",
    scale: "minor_pentatonic",
    tuning: "standard",
    position: "mid_5_9",
    bpm: 95,
    steps: [
      { stringIdx: 5, fret: 5 },
      { stringIdx: 5, fret: 8 },
      { stringIdx: 4, fret: 5 },
      { stringIdx: 4, fret: 7 },
      { stringIdx: 3, fret: 5 },
      { stringIdx: 3, fret: 7 },
      { stringIdx: 2, fret: 5 },
      { stringIdx: 2, fret: 7 },
      { stringIdx: 1, fret: 5 },
      { stringIdx: 1, fret: 8 },
      { stringIdx: 0, fret: 5 },
      { stringIdx: 0, fret: 8 }
    ]
  },
  {
    id: "e-blues-riff",
    title: "E Blues Turnaround Riff",
    root: "E",
    scale: "blues",
    tuning: "standard",
    position: "open_0_5",
    bpm: 88,
    steps: [
      { stringIdx: 5, fret: 0 },
      { stringIdx: 5, fret: 3 },
      { stringIdx: 4, fret: 0 },
      { stringIdx: 4, fret: 1 },
      { stringIdx: 4, fret: 2 },
      { stringIdx: 3, fret: 0 },
      { stringIdx: 3, fret: 2 },
      { stringIdx: 2, fret: 0 },
      { stringIdx: 2, fret: 3 },
      { stringIdx: 1, fret: 0 },
      { stringIdx: 1, fret: 3 },
      { stringIdx: 0, fret: 0 }
    ]
  }
];

const SAVED_KEY = "tab_and_scale_lab_saved_v8";

const state = {
  root: "A",
  scale: "major",
  tuning: "standard",
  position: "open_0_5",
  bpm: 100,
  steps: [],
  currentStep: 0,
  isPlaying: false,
  timerId: null,
  audioCtx: null,
  pitchTargetNote: "A",
  pitchTargetMidi: 69,
  pitchScore: 0
};

const els = {
  statusBadge: document.getElementById("statusBadge"),
  rootSelect: document.getElementById("rootSelect"),
  scaleSelect: document.getElementById("scaleSelect"),
  tuningSelect: document.getElementById("tuningSelect"),
  positionSelect: document.getElementById("positionSelect"),
  tempoRange: document.getElementById("tempoRange"),
  tempoValue: document.getElementById("tempoValue"),
  generateScaleBtn: document.getElementById("generateScaleBtn"),
  playScaleBtn: document.getElementById("playScaleBtn"),
  stopBtn: document.getElementById("stopBtn"),
  test440Btn: document.getElementById("test440Btn"),
  jumpToTabBtn: document.getElementById("jumpToTabBtn"),
  copyTabBtn: document.getElementById("copyTabBtn"),
  downloadTxtBtn: document.getElementById("downloadTxtBtn"),
  saveLocalBtn: document.getElementById("saveLocalBtn"),
  activeNoteBar: document.getElementById("activeNoteBar"),
  tabOutputSection: document.getElementById("tabOutputSection"),
  fretTabBoard: document.getElementById("fretTabBoard"),
  noteTabBoard: document.getElementById("noteTabBoard"),
  fretTabAscii: document.getElementById("fretTabAscii"),
  noteTabAscii: document.getElementById("noteTabAscii"),
  licksList: document.getElementById("licksList"),
  pitchPlayBtn: document.getElementById("pitchPlayBtn"),
  pitchReplayBtn: document.getElementById("pitchReplayBtn"),
  pitchChoices: document.getElementById("pitchChoices"),
  pitchFeedback: document.getElementById("pitchFeedback"),
  pitchScore: document.getElementById("pitchScore"),
  savedTabsContainer: document.getElementById("savedTabsContainer")
};

function noteFromMidi(midi) {
  return SHARP_NOTES[((midi % 12) + 12) % 12];
}

function getScalePitchClasses(root, scaleKey) {
  const rootIdx = SHARP_NOTES.indexOf(root);
  const scaleObj = SCALES[scaleKey] || SCALES.major;
  const safeRoot = rootIdx >= 0 ? rootIdx : 9;
  return scaleObj.intervals.map((semi) => (safeRoot + semi) % 12);
}

function buildScaleSteps() {
  const tuningObj = TUNINGS[state.tuning] || TUNINGS.standard;
  const posObj = POSITIONS[state.position] || POSITIONS.open_0_5;
  const pitchClasses = new Set(getScalePitchClasses(state.root, state.scale));
  const collected = [];

  for (let sIdx = tuningObj.strings.length - 1; sIdx >= 0; sIdx--) {
    const strObj = tuningObj.strings[sIdx];
    for (let fret = posObj.minFret; fret <= posObj.maxFret; fret++) {
      const midi = strObj.midi + fret;
      if (pitchClasses.has(midi % 12)) {
        collected.push({
          stringIdx: sIdx,
          fret,
          midi,
          note: noteFromMidi(midi)
        });
      }
    }
  }

  collected.sort((a, b) => a.midi - b.midi);
  return collected.slice(0, 20);
}

function playFreq(freq, duration = 0.28, gainPeak = 0.14) {
  try {
    if (!state.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) state.audioCtx = new AudioCtx();
    }
    if (!state.audioCtx) return;
    if (state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }

    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (err) {
    console.warn("Audio error:", err);
  }
}

function playMidi(midi, duration = 0.28) {
  const freq = 440 * Math.pow(2, (midi - 69) / 12);
  playFreq(freq, duration, 0.14);
}

function renderInteractiveBoard(boardEl, mode) {
  if (!boardEl) return;
  const tuningObj = TUNINGS[state.tuning] || TUNINGS.standard;
  const strings = tuningObj.strings;
  const stepCount = state.steps.length;

  boardEl.innerHTML = "";

  strings.forEach((strObj, sIdx) => {
    const lineEl = document.createElement("div");
    lineEl.className = "tab-string-line";

    const labelEl = document.createElement("div");
    labelEl.className = "tab-string-label";
    labelEl.textContent = strObj.name;
    lineEl.appendChild(labelEl);

    const trackEl = document.createElement("div");
    trackEl.className = "tab-string-track";

    for (let colIdx = 0; colIdx < stepCount; colIdx++) {
      const step = state.steps[colIdx];
      const matchesString = step && step.stringIdx === sIdx;
      const isCurrentCol = colIdx === state.currentStep;
      const isLandedHere = matchesString && isCurrentCol;

      const slotBtn = document.createElement("button");
      slotBtn.type = "button";
      slotBtn.className = `tab-slot ${matchesString ? "has-note" : ""} ${isLandedHere ? "active-hit" : ""}`;

      if (matchesString) {
        const displayText = mode === "fret" ? String(step.fret) : step.note;
        slotBtn.innerHTML = `<span class="slot-val">${displayText}</span>${
          isLandedHere ? '<span class="landed-circle" aria-hidden="true"></span>' : ""
        }`;
        slotBtn.addEventListener("click", () => {
          state.currentStep = colIdx;
          updateStepHighlight(true);
        });
      } else {
        slotBtn.innerHTML = `<span class="slot-val">-</span>`;
        slotBtn.addEventListener("click", () => {
          state.currentStep = colIdx;
          updateStepHighlight(true);
        });
      }

      trackEl.appendChild(slotBtn);
    }

    lineEl.appendChild(trackEl);
    boardEl.appendChild(lineEl);
  });
}

function formatAsciiTabs() {
  const tuningObj = TUNINGS[state.tuning] || TUNINGS.standard;
  const strings = tuningObj.strings;
  const totalCols = Math.max(56, 6 + state.steps.length * 3);

  const fretLines = strings.map((s) => `${s.name.padEnd(2, " ")}|${"-".repeat(totalCols)}|`);
  const noteLines = strings.map((s) => `${s.name.padEnd(2, " ")}|${"-".repeat(totalCols)}|`);

  const fretChars = fretLines.map((line) => line.split(""));
  const noteChars = noteLines.map((line) => line.split(""));

  state.steps.forEach((step, idx) => {
    const col = Math.min(totalCols - 4, 2 + idx * 3);
    const sIdx = step.stringIdx;
    const isHit = idx === state.currentStep;
    const fretStr = isHit ? `(${step.fret})` : String(step.fret);
    const noteStr = isHit ? `(${step.note})` : step.note;

    for (let c = 0; c < fretStr.length && col + c < fretChars[sIdx].length - 1; c++) {
      fretChars[sIdx][col + c] = fretStr[c];
    }

    for (let c = 0; c < noteStr.length && col + c < noteChars[sIdx].length - 1; c++) {
      noteChars[sIdx][col + c] = noteStr[c];
    }
  });

  return {
    fretTab: fretChars.map((arr) => arr.join("")).join("\n"),
    noteTab: noteChars.map((arr) => arr.join("")).join("\n")
  };
}

function renderTabs() {
  renderInteractiveBoard(els.fretTabBoard, "fret");
  renderInteractiveBoard(els.noteTabBoard, "note");
  const { fretTab, noteTab } = formatAsciiTabs();
  if (els.fretTabAscii) els.fretTabAscii.textContent = fretTab;
  if (els.noteTabAscii) els.noteTabAscii.textContent = noteTab;
}

function updateStepHighlight(playAudio = false) {
  renderTabs();
  const step = state.steps[state.currentStep];
  if (!step) {
    if (els.activeNoteBar) els.activeNoteBar.textContent = "Active Note: --";
    return;
  }

  const strObj = (TUNINGS[state.tuning] || TUNINGS.standard).strings[step.stringIdx];
  if (els.activeNoteBar) {
    els.activeNoteBar.textContent = `Active Note: ${step.note} (String ${strObj ? strObj.name : ""}, Fret ${step.fret})`;
  }

  if (playAudio) {
    playMidi(step.midi, 0.26);
  }
}

function stopPlayback() {
  state.isPlaying = false;
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  if (els.statusBadge) els.statusBadge.textContent = "Ready";
}

function startPlayback() {
  stopPlayback();
  if (!state.steps.length) {
    state.steps = buildScaleSteps();
  }
  if (!state.steps.length) return;

  state.isPlaying = true;
  state.currentStep = Math.max(0, state.currentStep);
  if (els.statusBadge) els.statusBadge.textContent = "Playing";
  updateStepHighlight(true);

  const msPerStep = Math.max(110, Math.round((60 / Math.max(40, state.bpm)) * 500));
  state.timerId = window.setInterval(() => {
    state.currentStep = (state.currentStep + 1) % state.steps.length;
    updateStepHighlight(true);
  }, msPerStep);
}

function populateSelectors() {
  if (els.rootSelect) {
    els.rootSelect.innerHTML = SHARP_NOTES.map((n) => `<option value="${n}">${n}</option>`).join("");
    els.rootSelect.value = state.root;
  }

  if (els.scaleSelect) {
    els.scaleSelect.innerHTML = Object.entries(SCALES)
      .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
      .join("");
    els.scaleSelect.value = state.scale;
  }

  if (els.tuningSelect) {
    els.tuningSelect.innerHTML = Object.entries(TUNINGS)
      .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
      .join("");
    els.tuningSelect.value = state.tuning;
  }

  if (els.positionSelect) {
    els.positionSelect.innerHTML = Object.entries(POSITIONS)
      .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
      .join("");
    els.positionSelect.value = state.position;
  }
}

function renderLicks() {
  if (!els.licksList) return;
  els.licksList.innerHTML = "";

  PRESET_LICKS.forEach((lick) => {
    const tuningObj = TUNINGS[lick.tuning] || TUNINGS.standard;
    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <strong>${lick.title}</strong>
      <span class="muted">${lick.root} ${SCALES[lick.scale]?.label || lick.scale} &bull; ${lick.bpm} BPM</span>
      <button type="button" class="btn btn-amber">Load into Studio</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      stopPlayback();
      state.root = lick.root;
      state.scale = lick.scale;
      state.tuning = lick.tuning;
      state.position = lick.position;
      state.bpm = lick.bpm;
      state.steps = lick.steps.map((st) => {
        const sObj = tuningObj.strings[st.stringIdx] || tuningObj.strings[0];
        const midi = sObj.midi + st.fret;
        return {
          stringIdx: st.stringIdx,
          fret: st.fret,
          midi,
          note: noteFromMidi(midi)
        };
      });
      state.currentStep = 0;
      populateSelectors();
      if (els.tempoRange) els.tempoRange.value = String(state.bpm);
      if (els.tempoValue) els.tempoValue.textContent = String(state.bpm);
      updateStepHighlight(false);
      switchTab("scale-modes");
    });

    els.licksList.appendChild(card);
  });
}

function pickMysteryNote() {
  const idx = Math.floor(Math.random() * SHARP_NOTES.length);
  state.pitchTargetNote = SHARP_NOTES[idx];
  state.pitchTargetMidi = 60 + idx;
}

function renderPitchChoices() {
  if (!els.pitchChoices) return;
  els.pitchChoices.innerHTML = "";

  SHARP_NOTES.forEach((note) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-dark";
    btn.textContent = note;
    btn.addEventListener("click", () => {
      if (note === state.pitchTargetNote) {
        state.pitchScore += 1;
        if (els.pitchScore) els.pitchScore.textContent = String(state.pitchScore);
        if (els.pitchFeedback) {
          els.pitchFeedback.innerHTML = `Score: <span id="pitchScore">${state.pitchScore}</span> &bull; Correct! That was <strong>${note}</strong>.`;
        }
        pickMysteryNote();
        setTimeout(() => playMidi(state.pitchTargetMidi, 0.35), 250);
      } else if (els.pitchFeedback) {
        els.pitchFeedback.innerHTML = `Score: <span id="pitchScore">${state.pitchScore}</span> &bull; Not quite (${note}). Try again or replay.`;
      }
    });
    els.pitchChoices.appendChild(btn);
  });
}

function getSavedTabs() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setSavedTabs(list) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn("Storage error:", err);
  }
}

function renderSavedTabs() {
  if (!els.savedTabsContainer) return;
  const items = getSavedTabs();
  els.savedTabsContainer.innerHTML = "";

  if (!items.length) {
    els.savedTabsContainer.innerHTML = `<p class="muted">No tabs saved yet.</p>`;
    return;
  }

  items.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <strong>${item.title}</strong>
      <span class="muted">${item.root} ${SCALES[item.scale]?.label || item.scale} &bull; ${item.bpm} BPM</span>
      <div class="action-row">
        <button type="button" class="btn btn-amber load-btn">Load</button>
        <button type="button" class="btn btn-red del-btn">Delete</button>
      </div>
    `;

    card.querySelector(".load-btn").addEventListener("click", () => {
      stopPlayback();
      state.root = item.root;
      state.scale = item.scale;
      state.tuning = item.tuning;
      state.position = item.position;
      state.bpm = item.bpm;
      state.steps = JSON.parse(JSON.stringify(item.steps || []));
      state.currentStep = 0;
      populateSelectors();
      if (els.tempoRange) els.tempoRange.value = String(state.bpm);
      if (els.tempoValue) els.tempoValue.textContent = String(state.bpm);
      updateStepHighlight(false);
      switchTab("scale-modes");
    });

    card.querySelector(".del-btn").addEventListener("click", () => {
      const next = getSavedTabs().filter((_, i) => i !== idx);
      setSavedTabs(next);
      renderSavedTabs();
    });

    els.savedTabsContainer.appendChild(card);
  });
}

function buildTabTextExport() {
  const { fretTab, noteTab } = formatAsciiTabs();
  return [
    `Tab & Scale Lab - ${state.root} ${SCALES[state.scale]?.label || state.scale}`,
    `Tuning: ${(TUNINGS[state.tuning] || TUNINGS.standard).label}`,
    `Position: ${(POSITIONS[state.position] || POSITIONS.open_0_5).label}`,
    `Tempo: ${state.bpm} BPM`,
    "",
    "FRET NUMBERS TAB:",
    fretTab,
    "",
    "PRESSED NOTE NAMES:",
    noteTab
  ].join("\n");
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `panel-${tabName}`);
  });

  if (tabName === "saved-tabs") {
    renderSavedTabs();
  }
}

function bindEvents() {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  if (els.rootSelect) {
    els.rootSelect.addEventListener("change", (e) => {
      state.root = e.target.value;
      state.steps = buildScaleSteps();
      state.currentStep = 0;
      updateStepHighlight(false);
    });
  }

  if (els.scaleSelect) {
    els.scaleSelect.addEventListener("change", (e) => {
      state.scale = e.target.value;
      state.steps = buildScaleSteps();
      state.currentStep = 0;
      updateStepHighlight(false);
    });
  }

  if (els.tuningSelect) {
    els.tuningSelect.addEventListener("change", (e) => {
      state.tuning = e.target.value;
      state.steps = buildScaleSteps();
      state.currentStep = 0;
      updateStepHighlight(false);
    });
  }

  if (els.positionSelect) {
    els.positionSelect.addEventListener("change", (e) => {
      state.position = e.target.value;
      state.steps = buildScaleSteps();
      state.currentStep = 0;
      updateStepHighlight(false);
    });
  }

  if (els.tempoRange) {
    els.tempoRange.addEventListener("input", (e) => {
      state.bpm = Number(e.target.value) || 100;
      if (els.tempoValue) els.tempoValue.textContent = String(state.bpm);
      if (state.isPlaying) {
        startPlayback();
      }
    });
  }

  if (els.generateScaleBtn) {
    els.generateScaleBtn.addEventListener("click", () => {
      stopPlayback();
      state.steps = buildScaleSteps();
      state.currentStep = 0;
      updateStepHighlight(false);
    });
  }

  if (els.playScaleBtn) els.playScaleBtn.addEventListener("click", startPlayback);
  if (els.stopBtn) els.stopBtn.addEventListener("click", stopPlayback);

  if (els.test440Btn) {
    els.test440Btn.addEventListener("click", () => {
      playFreq(440, 0.4, 0.16);
      if (els.activeNoteBar) els.activeNoteBar.textContent = "Active Note: A4 (440Hz Reference)";
    });
  }

  if (els.jumpToTabBtn) {
    els.jumpToTabBtn.addEventListener("click", () => {
      if (els.tabOutputSection) {
        els.tabOutputSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  if (els.copyTabBtn) {
    els.copyTabBtn.addEventListener("click", () => {
      const text = buildTabTextExport();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          if (els.statusBadge) els.statusBadge.textContent = "Copied Tab";
        }).catch(() => {});
      }
    });
  }

  if (els.downloadTxtBtn) {
    els.downloadTxtBtn.addEventListener("click", () => {
      const text = buildTabTextExport();
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${state.root}-${state.scale}-tab.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  if (els.saveLocalBtn) {
    els.saveLocalBtn.addEventListener("click", () => {
      const items = getSavedTabs();
      items.unshift({
        title: `${state.root} ${SCALES[state.scale]?.label || state.scale} (${state.position})`,
        root: state.root,
        scale: state.scale,
        tuning: state.tuning,
        position: state.position,
        bpm: state.bpm,
        steps: JSON.parse(JSON.stringify(state.steps))
      });
      setSavedTabs(items);
      renderSavedTabs();
      if (els.statusBadge) els.statusBadge.textContent = "Saved Locally";
    });
  }

  if (els.pitchPlayBtn) {
    els.pitchPlayBtn.addEventListener("click", () => {
      pickMysteryNote();
      playMidi(state.pitchTargetMidi, 0.35);
    });
  }

  if (els.pitchReplayBtn) {
    els.pitchReplayBtn.addEventListener("click", () => {
      playMidi(state.pitchTargetMidi, 0.35);
    });
  }
}

function registerSW() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

function init() {
  populateSelectors();
  bindEvents();
  renderLicks();
  renderPitchChoices();
  state.steps = buildScaleSteps();
  state.currentStep = 0;
  updateStepHighlight(false);
  renderSavedTabs();
  registerSW();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
