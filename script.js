/* ============================================================================
 * CS508 Minor Project — Multi-View Spotify Clone SPA (script.js)
 * Routes (data-route): home | search | library | detail | premium | support |
 *                      download | login | signup
 * Safe DOM builders + localStorage playlists + Web Audio API offline fallback
 * ============================================================================ */

const STORAGE_PLAYLISTS = "cs508_spotify_spa_playlists";
const LEGACY_STORAGE_ADMIN_STATE = "cs508_spotify_admin_state";
const STORAGE_ADMIN_STATE = "sp_cs508_admin_state_0904CS241083";
const PROXY_CHECK_URL = "http://localhost:8787/api/search?q=test";

const UPLOAD_API_URL = "http://localhost:8787/api/upload-mp3";
const MAX_LOCALSTORAGE_AUDIO_BYTES = 750 * 1024; // ~750 KB safe cap for browser localStorage
const MAX_UPLOAD_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB matching server.js
const AUDIO_DB_NAME = "CS508_Spotify_Audio";
const AUDIO_DB_STORE = "songs";
const AUDIO_DB_VERSION = 1;
const ENABLE_SYNTH_FALLBACK = false; // Disabled by default to prevent unwanted oscillator beep ("ringtone")
const MISSING_AUDIO_MSG = "Audio file not found — upload MP3 or place it in assets/audio/";

const LEGACY_AUDIO_MAP = {
  "./assets/audio/midnight-coding.mp3": "./assets/audio/midnight-coding.wav",
  "./assets/audio/banmore-rain.mp3": "./assets/audio/banmore-rain.wav",
  "./assets/audio/neon-highway.mp3": "./assets/audio/neon-highway.wav",
  "./assets/audio/quiet-library.mp3": "./assets/audio/quiet-library.wav",
  "./assets/audio/sunrise-rhythm.mp3": "./assets/audio/sunrise-rhythm.wav",
};

const DEFAULT_TRACKS = [
  { id: "t1", title: "Midnight Coding", artist: "Aarav Verma", album: "CS508 Sessions", duration: 8, audioPath: "./assets/audio/midnight-coding.wav", coverPath: "./assets/covers/midnight-coding.jpg", previewUrl: "", accentColor: "#1db954", gradient: "linear-gradient(135deg,#1db954,#0d3b1e)", freq: 261.63, notes: [261.63, 329.63, 392.0, 493.88, 392.0] },
  { id: "t2", title: "Banmore Rain", artist: "Meera Nair", album: "Monsoon Echoes", duration: 8, audioPath: "./assets/audio/banmore-rain.wav", coverPath: "./assets/covers/banmore-rain.jpg", previewUrl: "", accentColor: "#4e4376", gradient: "linear-gradient(135deg,#2b5876,#4e4376)", freq: 293.66, notes: [293.66, 349.23, 440.0, 523.25, 440.0] },
  { id: "t3", title: "Neon Highway", artist: "Kabir Sen", album: "Pulse Drift", duration: 8, audioPath: "./assets/audio/neon-highway.wav", coverPath: "./assets/covers/neon-highway.jpg", previewUrl: "", accentColor: "#c31432", gradient: "linear-gradient(135deg,#c31432,#240b36)", freq: 220.0, notes: [220.0, 261.63, 329.63, 440.0, 329.63] },
  { id: "t4", title: "Quiet Library", artist: "Riya Sharma", album: "Paper Notes", duration: 8, audioPath: "./assets/audio/quiet-library.wav", coverPath: "./assets/covers/quiet-library.jpg", previewUrl: "", accentColor: "#71b280", gradient: "linear-gradient(135deg,#134e5e,#71b280)", freq: 246.94, notes: [246.94, 293.66, 369.99, 440.0, 369.99] },
  { id: "t5", title: "Sunrise Rhythm", artist: "Dev Patel", album: "Morning Tape", duration: 8, audioPath: "./assets/audio/sunrise-rhythm.wav", coverPath: "./assets/covers/sunrise-rhythm.svg", previewUrl: "", accentColor: "#f59e0b", gradient: "linear-gradient(135deg,#d9462f,#f59e0b)", freq: 329.63, notes: [329.63, 392.0, 493.88, 587.33, 493.88] },
  {
    id: Date.now(),
    title: "Radha Kaise Na Jale",
    artist: "A. R. Rahman (Lagaan)",
    album: "Lagaan (CS508 Demo Entry)",
    duration: 30,
    color: "#15803d",
    accentColor: "#15803d",
    cover: "./assets/covers/radha-kaise-na-jale.jpg",
    coverPath: "./assets/covers/radha-kaise-na-jale.jpg",
    src: "./assets/audio/radha-kaise-na-jale.mp3",
    audioPath: "./assets/audio/radha-kaise-na-jale.mp3",
    sourceLabel: "Local Asset",
    previewUrl: "",
    gradient: "linear-gradient(135deg,#15803d,#16181d)",
    freq: 392.0,
    notes: [392.0, 440.0, 493.88, 587.33, 493.88],
  },
];

const DEFAULT_ARTISTS = [
  { id: "a1", name: "Aarav Verma", genre: "Lo-Fi Electronic", accentColor: "#1ed760", gradient: "linear-gradient(135deg,#1ed760,#163a24)" },
  { id: "a2", name: "Meera Nair", genre: "Indie Acoustic", accentColor: "#4389a2", gradient: "linear-gradient(135deg,#5c258d,#4389a2)" },
  { id: "a3", name: "Kabir Sen", genre: "Synthwave", accentColor: "#8e2de2", gradient: "linear-gradient(135deg,#8e2de2,#4a00e0)" },
  { id: "a4", name: "Riya Sharma", genre: "Ambient Piano", accentColor: "#2c5364", gradient: "linear-gradient(135deg,#0f2027,#2c5364)" },
  { id: "a5", name: "Dev Patel", genre: "Pop Fusion", accentColor: "#ff512f", gradient: "linear-gradient(135deg,#ff512f,#dd2476)" },
];

const DEFAULT_CHARTS = [
  { id: "c1", title: "Top Songs Global", subtitle: "Weekly worldwide streaming update", accentColor: "#e94560", gradient: "linear-gradient(135deg,#533483,#e94560)" },
  { id: "c2", title: "Top Songs India", subtitle: "Most played tracks across India", accentColor: "#71b280", gradient: "linear-gradient(135deg,#134e5e,#71b280)" },
  { id: "c3", title: "Top 50 Global", subtitle: "Daily most played worldwide", accentColor: "#1e3a8a", gradient: "linear-gradient(135deg,#1e3a8a,#0f172a)" },
  { id: "c4", title: "Top 50 India", subtitle: "Daily chart toppers from India", accentColor: "#f15f79", gradient: "linear-gradient(135deg,#b24592,#f15f79)" },
];

const DEFAULT_SETTINGS = {
  portfolioUrl: "./portfolio.html",
  collegeUrl: "https://srgoc.org",
  githubUrl: "https://github.com/",
  footerCredit:
    "CS508 Minor Project Demo — Developed by Pradeep Kumar (0904CS241083) | Guided by Prof. Preeti Jain | SRCEM Banmore (RGPV)",
  accentColor: "#1ed760",
};

const state = {
  route: "home",
  homeFilter: "all",
  adminTab: "songs",
  editingTrackId: null,
  editingChartId: null,
  confirmReset: false,
  proxyStatus: "checking", // "checking" | "online" | "offline"
  query: "",
  detail: null, // { kind: "artist"|"chart"|"playlist", item, tracks }
  tracks: DEFAULT_TRACKS.map((t) => ({ ...t, notes: [...t.notes] })),
  artists: DEFAULT_ARTISTS.map((a) => ({ ...a })),
  charts: DEFAULT_CHARTS.map((c) => ({ ...c })),
  playlists: [],
  settings: { ...DEFAULT_SETTINGS },
  userName: null,
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.7,
  activeEngine: "none", // "none" | "html5" | "synth"
  activeSourceLabel: "",
  activeSourceKind: "synth", // "local" | "upload" | "proxy" | "synth"
  playbackToken: 0,
  audioEl: null,
  sessionAudioUrls: {}, // trackId -> blob: URL for session-only uploads
  pendingUploadFile: null, // File selected in Admin Songs Manager
  pendingUploadName: "",
  pendingPersistLocal: false,
  synthCtx: null,
  synthGain: null,
  synthOsc: null,
  synthTimer: null,
  toastTimer: null,
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatTime(sec) {
  const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
}

function syncSlider(input, val, max) {
  input.style.setProperty("--pct", `${max > 0 ? Math.min(100, (val / max) * 100) : 0}%`);
}

function isSafeUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("./") || trimmed.startsWith("/");
}

// Normalize relative assets/audio/ paths to lowercase, space-free kebab-case
// so links work without 404s on both VS Code Live Server and GitHub Pages.
function normalizeLocalAudioPath(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "";
  const trimmed = rawPath.trim().replace(/\\/g, "/");
  if (/^(https?:\/\/|blob:|data:)/i.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(?:\.\/|\/)?assets\/audio\/(.+)$/i);
  if (!match) return trimmed;
  const filename = match[1].split("?")[0].split("#")[0];
  const lastDot = filename.lastIndexOf(".");
  const rawStem = lastDot > 0 ? filename.slice(0, lastDot) : filename;
  const ext = lastDot > 0 ? filename.slice(lastDot).toLowerCase() : "";
  const cleanStem = rawStem
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_.]+|[-_.]+$/g, "");
  if (!cleanStem) return "";
  return `./assets/audio/${cleanStem}${ext}`;
}

function isSafeAudioDataUrl(url) {
  return typeof url === "string" && /^data:audio\/(mpeg|mp3|wav|x-wav|ogg|webm);base64,/i.test(url.trim());
}

function isSafeAudioSrc(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return isSafeUrl(trimmed) || trimmed.startsWith("blob:") || isSafeAudioDataUrl(trimmed);
}

/* ---- IndexedDB Persistent Storage for Uploaded Audio Blobs ---- */
let audioDbPromise = null;

function openAudioDB() {
  if (audioDbPromise) return audioDbPromise;
  audioDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not supported in this browser"));
      return;
    }
    const req = indexedDB.open(AUDIO_DB_NAME, AUDIO_DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(AUDIO_DB_STORE)) {
        db.createObjectStore(AUDIO_DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      audioDbPromise = null;
      reject(req.error || new Error("Failed to open IndexedDB"));
    };
  });
  return audioDbPromise;
}

async function saveAudioBlob(id, fileBlob) {
  if (!id || !fileBlob) return false;
  try {
    const db = await openAudioDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_DB_STORE, "readwrite");
      tx.objectStore(AUDIO_DB_STORE).put(fileBlob, String(id));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Failed to save audio blob"));
    });
  } catch (_) {
    return false;
  }
}

async function getAudioBlob(id) {
  if (!id) return null;
  try {
    const db = await openAudioDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_DB_STORE, "readonly");
      const req = tx.objectStore(AUDIO_DB_STORE).get(String(id));
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error("Failed to read audio blob"));
    });
  } catch (_) {
    return null;
  }
}

async function deleteAudioBlob(id) {
  if (!id) return false;
  try {
    const db = await openAudioDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_DB_STORE, "readwrite");
      tx.objectStore(AUDIO_DB_STORE).delete(String(id));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Failed to delete audio blob"));
    });
  } catch (_) {
    return false;
  }
}

async function clearAllAudioBlobs() {
  try {
    const db = await openAudioDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_DB_STORE, "readwrite");
      tx.objectStore(AUDIO_DB_STORE).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Failed to clear audio store"));
    });
  } catch (_) {
    return false;
  }
}

function getTrackSourceMeta(track) {
  if (!track) return { label: "Audio Missing", kind: "missing" };
  const hasLocal = Boolean((track.audioPath || track.src) && isSafeUrl(track.audioPath || track.src));
  const hasSession = Boolean(state.sessionAudioUrls[track.id]);
  const hasStoredBlob = Boolean(track.hasStoredBlob);
  const hasSavedUpload = Boolean(track.localAudioDataUrl && isSafeAudioDataUrl(track.localAudioDataUrl));
  const hasPreview = Boolean(track.previewUrl && isSafeUrl(track.previewUrl));
  if (hasLocal) return { label: "Local Asset", kind: "local" };
  if (hasSession) return { label: "Uploaded (Session)", kind: "upload" };
  if (hasStoredBlob) return { label: "Uploaded (Saved)", kind: "upload" };
  if (hasSavedUpload) return { label: "Uploaded (Saved)", kind: "upload" };
  if (hasPreview) return { label: "Proxy Preview", kind: "proxy" };
  return ENABLE_SYNTH_FALLBACK
    ? { label: "Web Audio Synth", kind: "synth" }
    : { label: "Audio Missing", kind: "missing" };
}

async function resolveAudioCandidates(track) {
  const candidates = [];
  if (!track) return candidates;
  // Priority 1: Direct track.src / local project asset (./assets/audio/*.mp3 or *.wav)
  const localAudio = normalizeLocalAudioPath(track.audioPath || track.src || "");
  if (localAudio && isSafeUrl(localAudio)) {
    candidates.push({ url: localAudio, label: "Local Asset", kind: "local" });
  }
  // Priority 2: Active session URL or persistent IndexedDB Blob (survives page reload)
  if (state.sessionAudioUrls[track.id] && isSafeAudioSrc(state.sessionAudioUrls[track.id])) {
    candidates.push({ url: state.sessionAudioUrls[track.id], label: "Uploaded (Session)", kind: "upload" });
  } else if (track.hasStoredBlob) {
    const storedBlob = await getAudioBlob(track.id);
    if (storedBlob) {
      const freshBlobUrl = URL.createObjectURL(storedBlob);
      if (state.sessionAudioUrls[track.id]) {
        try { URL.revokeObjectURL(state.sessionAudioUrls[track.id]); } catch (_) {}
      }
      state.sessionAudioUrls[track.id] = freshBlobUrl;
      candidates.push({ url: freshBlobUrl, label: "Uploaded (Saved)", kind: "upload" });
    }
  }
  if (track.localAudioDataUrl && isSafeAudioDataUrl(track.localAudioDataUrl)) {
    candidates.push({ url: track.localAudioDataUrl, label: "Uploaded (Saved)", kind: "upload" });
  }
  // Priority 3: Optional Spotify proxy preview_url
  if (track.previewUrl && isSafeUrl(track.previewUrl)) {
    candidates.push({ url: track.previewUrl.trim(), label: "Proxy Preview", kind: "proxy" });
  }
  return candidates;
}

function makeNotesFromFreq(baseFreq) {
  const f = Number.isFinite(Number(baseFreq)) && Number(baseFreq) >= 80 && Number(baseFreq) <= 1200 ? Number(baseFreq) : 261.63;
  return [f, f * 1.25, f * 1.5, f * 1.875, f * 1.5];
}

function makeGradient(hex) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#1ed760";
  return `linear-gradient(135deg, ${safe}, #16181d)`;
}

function applySiteSettings() {
  const s = state.settings;
  const accent = /^#[0-9a-fA-F]{6}$/.test(s.accentColor) ? s.accentColor : "#1ed760";
  document.documentElement.style.setProperty("--green", accent);
  document.documentElement.style.setProperty("--accent", accent);

  const pLink = document.getElementById("footerPortfolioLink");
  if (pLink && isSafeUrl(s.portfolioUrl)) pLink.href = s.portfolioUrl;

  const cLink = document.getElementById("footerCollegeLink");
  if (cLink && isSafeUrl(s.collegeUrl)) cLink.href = s.collegeUrl;

  const gLink = document.getElementById("footerGithubLink");
  if (gLink && isSafeUrl(s.githubUrl)) gLink.href = s.githubUrl;

  const credit = document.getElementById("footerCreditText");
  if (credit && s.footerCredit) credit.textContent = s.footerCredit;
}

function stripBlobUrlsFromTrack(track) {
  const clean = { ...track };
  if (typeof clean.src === "string" && clean.src.startsWith("blob:")) clean.src = "";
  if (typeof clean.audioPath === "string" && clean.audioPath.startsWith("blob:")) clean.audioPath = "";
  if (typeof clean.cover === "string" && clean.cover.startsWith("blob:")) clean.cover = "";
  if (typeof clean.coverPath === "string" && clean.coverPath.startsWith("blob:")) clean.coverPath = "";
  if (typeof clean.previewUrl === "string" && clean.previewUrl.startsWith("blob:")) clean.previewUrl = "";
  return clean;
}

function syncWindowTracks() {
  window.tracks = state.tracks;
}

function saveAdminState() {
  syncWindowTracks();
  try {
    const cleanTracks = state.tracks.map(stripBlobUrlsFromTrack);
    const payload = {
      tracks: cleanTracks,
      artists: state.artists,
      charts: state.charts,
      playlists: state.playlists,
      settings: state.settings,
    };
    localStorage.setItem(STORAGE_ADMIN_STATE, JSON.stringify(payload));
    localStorage.setItem(STORAGE_PLAYLISTS, JSON.stringify(state.playlists));
    return { ok: true };
  } catch (err) {
    const isQuota = err && (err.name === "QuotaExceededError" || err.code === 22);
    return { ok: false, quotaExceeded: Boolean(isQuota) };
  }
}

function normalizeTrackFromStorage(t, i) {
  const rawAudio = typeof (t.audioPath || t.src) === "string" ? String(t.audioPath || t.src).trim() : "";
  const safeAudioRaw = rawAudio.startsWith("blob:") ? "" : normalizeLocalAudioPath(rawAudio);
  const migratedAudio = LEGACY_AUDIO_MAP[safeAudioRaw] || safeAudioRaw;
  const defaultMatch = DEFAULT_TRACKS.find((d) => String(d.id) === String(t.id) || (t.title && d.title === t.title));
  const rawCover = typeof (t.coverPath || t.cover) === "string" ? String(t.coverPath || t.cover).trim() : "";
  const coverPath = isSafeUrl(rawCover) ? rawCover : (defaultMatch ? defaultMatch.coverPath : "");
  const freq = Number(t.freq) >= 80 && Number(t.freq) <= 1200 ? Number(t.freq) : (defaultMatch ? defaultMatch.freq : 261.63);
  const accent = /^#[0-9a-fA-F]{6}$/.test(t.accentColor || t.color)
    ? (t.accentColor || t.color)
    : (defaultMatch ? defaultMatch.accentColor : "#1ed760");
  const audioPath = isSafeUrl(migratedAudio) ? migratedAudio : "";
  const hasStoredBlob = Boolean(t.hasStoredBlob);
  const sourceLabel = hasStoredBlob && !audioPath
    ? "Uploaded (Saved)"
    : (t.sourceLabel || (audioPath ? "Local Asset" : "Audio Missing"));
  return {
    id: t.id !== undefined && t.id !== null ? t.id : `trk-${i}`,
    title: String(t.title || "Untitled Track"),
    artist: String(t.artist || "Unknown Artist"),
    album: String(t.album || "CS508 Sessions"),
    duration: Number(t.duration) > 0 ? Number(t.duration) : 8,
    color: accent,
    accentColor: accent,
    cover: coverPath,
    coverPath,
    src: audioPath,
    audioPath,
    hasStoredBlob,
    sourceLabel,
    previewUrl: isSafeUrl(t.previewUrl) ? t.previewUrl.trim() : "",
    localAudioDataUrl: isSafeAudioDataUrl(t.localAudioDataUrl) ? t.localAudioDataUrl : "",
    gradient: t.gradient || makeGradient(accent),
    freq,
    notes: Array.isArray(t.notes) && t.notes.length ? t.notes : makeNotesFromFreq(freq),
  };
}

function loadAdminState() {
  try {
    const rawStr =
      localStorage.getItem(STORAGE_ADMIN_STATE) ||
      localStorage.getItem(LEGACY_STORAGE_ADMIN_STATE) ||
      "null";
    const raw = JSON.parse(rawStr);
    if (raw && typeof raw === "object") {
      if (Array.isArray(raw.tracks) && raw.tracks.length > 0) {
        state.tracks = raw.tracks.map(normalizeTrackFromStorage);
      }
      if (Array.isArray(raw.artists)) state.artists = raw.artists;
      if (Array.isArray(raw.charts)) state.charts = raw.charts;
      if (Array.isArray(raw.playlists)) state.playlists = raw.playlists;
      if (raw.settings && typeof raw.settings === "object") {
        state.settings = { ...DEFAULT_SETTINGS, ...raw.settings };
      }
    } else {
      const legacy = JSON.parse(localStorage.getItem(STORAGE_PLAYLISTS) || "[]");
      state.playlists = Array.isArray(legacy) ? legacy : [];
    }
  } catch (_) {
    state.playlists = [];
  }

  // Guarantee "Radha Kaise Na Jale" is present in the demo catalog (no duplicate push)
  const hasRadha = state.tracks.some(
    (t) => String(t.title || "").toLowerCase() === "radha kaise na jale"
  );
  if (!hasRadha) {
    const radhaEntry = {
      id: Date.now(),
      title: "Radha Kaise Na Jale",
      artist: "A. R. Rahman (Lagaan)",
      album: "Lagaan (CS508 Demo Entry)",
      duration: 30,
      color: "#15803d",
      accentColor: "#15803d",
      cover: "./assets/covers/radha-kaise-na-jale.jpg",
      coverPath: "./assets/covers/radha-kaise-na-jale.jpg",
      src: "./assets/audio/radha-kaise-na-jale.mp3",
      audioPath: "./assets/audio/radha-kaise-na-jale.mp3",
      sourceLabel: "Local Asset",
      previewUrl: "",
      localAudioDataUrl: "",
      gradient: "linear-gradient(135deg,#15803d,#16181d)",
      freq: 392.0,
      notes: [392.0, 440.0, 493.88, 587.33, 493.88],
    };
    state.tracks.push(radhaEntry);
    saveAdminState();
  }

  state.queue = [...state.tracks];
  syncWindowTracks();
  applySiteSettings();
}

function loadPlaylists() { loadAdminState(); }
function savePlaylists() { saveAdminState(); }

/* ---- Resilient 3-Tier Audio Playback Engine (Local -> Upload -> Proxy -> Synth) ---- */
function getAudioElement() {
  if (!state.audioEl) {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = state.volume;
    audio.addEventListener("loadedmetadata", () => {
      if (state.activeEngine === "html5" && Number.isFinite(audio.duration) && audio.duration > 0) {
        state.duration = audio.duration;
        updateProgressUI();
      }
    });
    audio.addEventListener("timeupdate", () => {
      if (state.activeEngine === "html5" && state.isPlaying) {
        state.currentTime = audio.currentTime || 0;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          state.duration = audio.duration;
        }
        updateProgressUI();
      }
    });
    audio.addEventListener("ended", () => {
      if (state.activeEngine === "html5" && state.isPlaying) {
        playTrack(state.currentIndex + 1);
      }
    });
    state.audioEl = audio;
  }
  return state.audioEl;
}

function stopSynth() {
  if (state.synthTimer) { clearInterval(state.synthTimer); state.synthTimer = null; }
  if (state.synthOsc) {
    try { state.synthOsc.stop(); state.synthOsc.disconnect(); } catch (_) {}
    state.synthOsc = null;
  }
}

// Central safeguard: always stop BOTH HTML5 Audio and Web Audio oscillator to prevent overlap
function stopAllAudio(resetTime = false) {
  state.playbackToken += 1;
  stopSynth();
  if (state.audioEl) {
    try {
      state.audioEl.pause();
      if (resetTime) state.audioEl.currentTime = 0;
    } catch (_) {}
  }
  if (resetTime) state.currentTime = 0;
}

function setSourceBadgeUI(label, kind) {
  state.activeSourceLabel = label || "";
  state.activeSourceKind = kind || "synth";
  const badge = document.getElementById("playerSourceBadge");
  if (!badge) return;
  if (!label) {
    badge.hidden = true;
    return;
  }
  badge.hidden = false;
  badge.textContent = label;
  badge.className = `audio-source-badge is-${kind || "synth"}`;
}

function startSynth(track, startAt = 0) {
  stopSynth();
  if (state.audioEl) {
    try { state.audioEl.pause(); } catch (_) {}
  }
  state.activeEngine = "synth";
  state.duration = track.duration || 8;
  state.currentTime = Math.min(startAt, state.duration);
  setSourceBadgeUI("Web Audio Synth", "synth");

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    updateProgressUI();
    return;
  }
  if (!state.synthCtx) {
    state.synthCtx = new AudioCtx();
    state.synthGain = state.synthCtx.createGain();
    state.synthGain.gain.value = state.volume * 0.14;
    state.synthGain.connect(state.synthCtx.destination);
  }
  if (state.synthCtx.state === "suspended") state.synthCtx.resume().catch(() => {});
  const notes = Array.isArray(track.notes) && track.notes.length ? track.notes : makeNotesFromFreq(track.freq);
  const osc = state.synthCtx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = notes[0];
  osc.connect(state.synthGain);
  osc.start();
  state.synthOsc = osc;
  let step = Math.floor(state.currentTime);
  state.synthTimer = setInterval(() => {
    if (!state.isPlaying || state.activeEngine !== "synth") return;
    state.currentTime += 0.25;
    if (Math.floor(state.currentTime) !== step) {
      step = Math.floor(state.currentTime);
      osc.frequency.setTargetAtTime(notes[step % notes.length], state.synthCtx.currentTime, 0.04);
    }
    if (state.currentTime >= state.duration) {
      playTrack(state.currentIndex + 1);
      return;
    }
    updateProgressUI();
  }, 250);
  updateProgressUI();
}

function tryPlayCandidate(track, candidates, idx, startAt, token) {
  if (token !== state.playbackToken) return;
  if (idx >= candidates.length) {
    if (ENABLE_SYNTH_FALLBACK) {
      startSynth(track, startAt);
      updateInspector(
        track.title,
        `${track.artist} · ${track.album}`,
        track.gradient,
        "Now Playing",
        track.coverPath,
        { label: "Web Audio Synth", kind: "synth" },
        "No reachable MP3/WAV or autoplay was blocked — using built-in Web Audio API tone fallback."
      );
      return;
    }
    // Keep playback silent & clean instead of playing an unwanted oscillator beep
    stopAllAudio(false);
    state.activeEngine = "none";
    state.isPlaying = false;
    syncPlayIcons();
    setSourceBadgeUI("Audio Missing", "missing");
    showToast(MISSING_AUDIO_MSG);
    updateInspector(
      track.title,
      `${track.artist} · ${track.album}`,
      track.gradient,
      "Audio Unavailable",
      track.coverPath,
      { label: "Audio Missing", kind: "missing" },
      MISSING_AUDIO_MSG
    );
    updateProgressUI();
    return;
  }

  const candidate = candidates[idx];
  const audio = getAudioElement();
  state.activeEngine = "html5";
  state.duration = track.duration || 8;
  state.currentTime = startAt;
  setSourceBadgeUI(candidate.label, candidate.kind);

  let settled = false;
  const fallbackNext = () => {
    if (settled || token !== state.playbackToken) return;
    settled = true;
    audio.removeEventListener("error", fallbackNext);
    tryPlayCandidate(track, candidates, idx + 1, startAt, token);
  };

  audio.addEventListener("error", fallbackNext, { once: true });
  try {
    audio.pause();
    audio.src = candidate.url;
    audio.volume = state.volume;
    audio.currentTime = startAt;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (settled || token !== state.playbackToken) {
            try { audio.pause(); } catch (_) {}
            return;
          }
          settled = true;
          audio.removeEventListener("error", fallbackNext);
          state.activeEngine = "html5";
          setSourceBadgeUI(candidate.label, candidate.kind);
          const noteText =
            candidate.kind === "local"
              ? "Playing local royalty-free demo audio directly from ./assets/audio/ (works 100% offline)."
              : candidate.kind === "upload"
              ? "Playing user-uploaded audio clip from Admin Panel (local session/browser storage)."
              : "Playing optional 30s preview stream returned by the local Node.js proxy.";
          updateInspector(
            track.title,
            `${track.artist} · ${track.album}`,
            track.gradient,
            "Now Playing",
            track.coverPath,
            { label: candidate.label, kind: candidate.kind },
            noteText
          );
          updateProgressUI();
        })
        .catch(() => fallbackNext());
    }
  } catch (_) {
    fallbackNext();
  }
}

function renderCoverBox(box, title, gradient, coverPath) {
  box.innerHTML = "";
  box.style.background = gradient || "#1f1f1f";
  if (coverPath && isSafeUrl(coverPath)) {
    const img = document.createElement("img");
    img.src = coverPath;
    img.alt = title;
    img.onerror = () => {
      img.remove();
      box.textContent = title ? title.slice(0, 2).toUpperCase() : "♪";
    };
    box.appendChild(img);
  } else {
    box.textContent = title ? title.slice(0, 2).toUpperCase() : "♪";
  }
}

async function playTrack(index, nextQueue) {
  if (nextQueue) state.queue = nextQueue;
  if (!state.queue.length) return;

  stopAllAudio(true);
  state.currentIndex = (index + state.queue.length) % state.queue.length;
  const track = state.queue[state.currentIndex];
  const token = state.playbackToken;
  state.isPlaying = true;

  renderCoverBox(document.getElementById("playerCover"), track.title, track.gradient, track.coverPath);
  document.getElementById("playerTitle").textContent = track.title;
  document.getElementById("playerArtist").textContent = track.artist;

  const loadingMeta = getTrackSourceMeta(track);
  setSourceBadgeUI(loadingMeta.label, loadingMeta.kind);
  updateInspector(
    track.title,
    `${track.artist} · ${track.album}`,
    track.gradient,
    "Loading Track",
    track.coverPath,
    loadingMeta,
    "Checking direct audio path and persistent IndexedDB upload storage..."
  );

  syncPlayIcons();
  updateProgressUI();

  const candidates = await resolveAudioCandidates(track);
  if (token !== state.playbackToken) return;

  const initialMeta = candidates.length
    ? { label: candidates[0].label, kind: candidates[0].kind }
    : (ENABLE_SYNTH_FALLBACK
        ? { label: "Web Audio Synth", kind: "synth" }
        : { label: "Audio Missing", kind: "missing" });

  setSourceBadgeUI(initialMeta.label, initialMeta.kind);
  tryPlayCandidate(track, candidates, 0, 0, token);
}

async function togglePlayPause() {
  if (state.currentIndex === -1) { playTrack(0, state.tracks); return; }
  const track = state.queue[state.currentIndex];
  if (!track) return;

  if (state.isPlaying) {
    state.isPlaying = false;
    stopAllAudio(false);
    syncPlayIcons();
    return;
  }

  state.isPlaying = true;
  const token = ++state.playbackToken;
  syncPlayIcons();

  if (state.activeEngine === "html5" && state.audioEl && state.audioEl.src) {
    const playPromise = state.audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(async () => {
        if (token !== state.playbackToken) return;
        const candidates = await resolveAudioCandidates(track);
        if (token !== state.playbackToken) return;
        tryPlayCandidate(track, candidates, 0, state.currentTime, token);
      });
    }
  } else {
    const candidates = await resolveAudioCandidates(track);
    if (token !== state.playbackToken) return;
    tryPlayCandidate(track, candidates, 0, state.currentTime, token);
  }
}

function syncPlayIcons() {
  document.getElementById("playIcon").hidden = state.isPlaying;
  document.getElementById("pauseIcon").hidden = !state.isPlaying;
}

function updateProgressUI() {
  const seek = document.getElementById("seekBar");
  const pct = state.duration > 0 ? Math.min(100, (state.currentTime / state.duration) * 100) : 0;
  seek.value = String(pct);
  syncSlider(seek, pct, 100);
  document.getElementById("currentTime").textContent = formatTime(state.currentTime);
  document.getElementById("totalTime").textContent = formatTime(state.duration);
}

function updateInspector(title, subtitle, gradient, kicker, coverPath, sourceMeta, noteText) {
  document.getElementById("inspectorEmpty").hidden = true;
  const active = document.getElementById("inspectorActive");
  active.hidden = false;
  active.innerHTML = "";
  const head = el("div", "");
  head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;";
  const k = el("div", "", kicker);
  k.style.cssText = "font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--green,#1ed760)";
  head.appendChild(k);
  if (sourceMeta && sourceMeta.label) {
    head.appendChild(el("span", `audio-source-badge is-${sourceMeta.kind || "synth"}`, sourceMeta.label));
  }

  const art = el("div", "inspector-art");
  renderCoverBox(art, title, gradient, coverPath);
  const h = el("h3", "", title);
  const sub = el("p", "card-sub", subtitle);
  active.append(head, art, h, sub);

  const note = el("div", "inspector-note-box");
  note.append(
    el("strong", "", "CS508 Audio & Viva Note"),
    el("span", "", noteText || "Demo builds use royalty-free generated clips or Web Audio tones rather than copyrighted full tracks.")
  );
  active.appendChild(note);
}

/* ---- Sidebar Playlists ---- */
function renderSidebarPlaylists() {
  const list = document.getElementById("sidebarPlaylists");
  list.innerHTML = "";
  state.playlists.forEach((pl) => {
    const li = el("li");
    const btn = el("button", "playlist-item");
    btn.type = "button";
    const thumb = el("div", "playlist-thumb", "♫");
    const meta = el("div");
    meta.append(el("div", "playlist-name", pl.name), el("div", "playlist-sub", `Playlist · ${pl.tracks.length} songs`));
    btn.append(thumb, meta);
    btn.addEventListener("click", () => openDetail("playlist", pl, pl.tracks));
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function createPlaylist(nameInput) {
  const name = (nameInput || "").trim() || `My Playlist #${state.playlists.length + 1}`;
  const pl = { id: `pl-${Date.now()}`, name, gradient: "linear-gradient(135deg,#282828,#1ed76055)", tracks: [...state.tracks] };
  state.playlists.push(pl);
  saveAdminState();
  renderSidebarPlaylists();
  showToast(`Created "${pl.name}"`);
  return pl;
}

/* ---- Route Views ---- */
function navigate(route) {
  state.route = route;
  document.querySelectorAll(".nav-link[data-route]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-route") === route);
  });
  renderRoute();
  document.getElementById("centerPane").scrollTo({ top: 0 });
}

function openDetail(kind, item, tracks) {
  state.detail = { kind, item, tracks };
  updateInspector(item.title || item.name, item.subtitle || item.genre || `${tracks.length} songs`, item.gradient, kind.toUpperCase());
  navigate("detail");
}

function buildTrackCard(track, list, idx) {
  const card = el("article", "media-card");
  const art = el("div", "card-art");
  art.style.background = track.gradient || makeGradient(track.accentColor);
  if (track.coverPath && isSafeUrl(track.coverPath)) {
    const img = document.createElement("img");
    img.src = track.coverPath;
    img.alt = track.title;
    img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;";
    img.onerror = () => { img.remove(); art.insertBefore(document.createTextNode(track.title.slice(0, 2).toUpperCase()), art.firstChild); };
    art.appendChild(img);
  } else {
    art.appendChild(document.createTextNode(track.title.slice(0, 2).toUpperCase()));
  }
  art.appendChild(el("span", "play-badge", "▶"));
  card.append(art, el("div", "card-title", track.title), el("div", "card-sub", track.artist));
  card.addEventListener("click", () => playTrack(idx, list));
  return card;
}

function renderHome(container) {
  const target = container || (state.route === "home" ? document.getElementById("routeView") : null);
  if (!target) return;
  if (!container) target.innerHTML = "";
  const chips = el("div", "chip-row");
  ["all", "trending", "charts"].forEach((key) => {
    const b = el("button", `chip-btn${state.homeFilter === key ? " is-active" : ""}`, key === "all" ? "All" : key === "trending" ? "Trending" : "Charts");
    b.type = "button";
    b.addEventListener("click", () => { state.homeFilter = key; renderRoute(); });
    chips.appendChild(b);
  });
  target.appendChild(chips);
  container = target;

  if (state.homeFilter === "all" || state.homeFilter === "trending") {
    const sec = el("section", "view-section");
    const head = el("div", "section-head");
    head.appendChild(el("h2", "", "Trending songs"));
    const grid = el("div", "card-grid");
    state.tracks.forEach((tr, i) => grid.appendChild(buildTrackCard(tr, state.tracks, i)));
    sec.append(head, grid);
    container.appendChild(sec);
  }

  if (state.homeFilter === "all") {
    const sec = el("section", "view-section");
    const head = el("div", "section-head");
    head.appendChild(el("h2", "", "Popular artists"));
    const grid = el("div", "card-grid");
    state.artists.forEach((a) => {
      const card = el("article", "media-card");
      const art = el("div", "card-art circle", a.name.slice(0, 2).toUpperCase());
      art.style.background = a.gradient || makeGradient(a.accentColor);
      card.append(art, el("div", "card-title", a.name), el("div", "card-sub", a.genre));
      card.addEventListener("click", () => openDetail("artist", a, state.tracks.filter((t) => t.artist === a.name)));
      grid.appendChild(card);
    });
    sec.append(head, grid);
    container.appendChild(sec);
  }

  if (state.homeFilter === "all" || state.homeFilter === "charts") {
    const sec = el("section", "view-section");
    const head = el("div", "section-head");
    head.appendChild(el("h2", "", "Featured Charts"));
    const grid = el("div", "card-grid");
    state.charts.forEach((c) => {
      const card = el("article", "media-card");
      const art = el("div", "card-art", c.title);
      art.style.background = c.gradient || makeGradient(c.accentColor);
      card.append(art, el("div", "card-title", c.title), el("div", "card-sub", c.subtitle));
      card.addEventListener("click", () => openDetail("chart", c, state.tracks));
      grid.appendChild(card);
    });
    sec.append(head, grid);
    container.appendChild(sec);
  }
}

function renderSearch(container) {
  const q = state.query.trim().toLowerCase();
  const tracks = q ? state.tracks.filter((t) => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)) : state.tracks;
  const artists = q ? state.artists.filter((a) => a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)) : state.artists;
  const headRow = el("div", "section-head");
  headRow.appendChild(el("h2", "view-title", q ? `Search results for "${state.query.trim()}"` : "Browse catalog"));
  if (q) {
    const spBtn = el("button", "green-pill-btn", "Search & Play");
    spBtn.type = "button";
    spBtn.addEventListener("click", () => playAnySongByQuery(state.query));
    headRow.appendChild(spBtn);
  }
  container.appendChild(headRow);
  const s1 = el("section", "view-section");
  s1.style.marginTop = "16px";
  s1.appendChild(el("h3", "", `Songs (${tracks.length})`));
  const g1 = el("div", "card-grid");
  g1.style.marginTop = "10px";
  tracks.forEach((tr, i) => g1.appendChild(buildTrackCard(tr, tracks, i)));
  s1.appendChild(g1);
  container.appendChild(s1);

  const s2 = el("section", "view-section");
  s2.appendChild(el("h3", "", `Artists (${artists.length})`));
  const g2 = el("div", "card-grid");
  g2.style.marginTop = "10px";
  artists.forEach((a) => {
    const card = el("article", "media-card");
    const art = el("div", "card-art circle", a.name.slice(0, 2).toUpperCase());
    art.style.background = a.gradient || makeGradient(a.accentColor);
    card.append(art, el("div", "card-title", a.name), el("div", "card-sub", a.genre));
    card.addEventListener("click", () => openDetail("artist", a, state.tracks.filter((t) => t.artist === a.name)));
    g2.appendChild(card);
  });
  s2.appendChild(g2);
  container.appendChild(s2);
}

function renderLibrary(container) {
  container.appendChild(el("h2", "view-title", "Your Library"));
  const row = el("form", "inline-create");
  const input = el("input");
  input.placeholder = "New playlist name (e.g., Study Beats)";
  const btn = el("button", "green-pill-btn", "Create");
  btn.type = "submit";
  row.append(input, btn);
  row.addEventListener("submit", (e) => {
    e.preventDefault();
    createPlaylist(input.value);
    renderRoute();
  });
  container.appendChild(row);

  if (!state.playlists.length) {
    container.appendChild(el("p", "card-sub", "No playlists created yet. Add one above to save it in localStorage."));
    return;
  }
  const grid = el("div", "card-grid");
  state.playlists.forEach((pl) => {
    const card = el("article", "media-card");
    const art = el("div", "card-art", "♫");
    art.style.background = pl.gradient;
    card.append(art, el("div", "card-title", pl.name), el("div", "card-sub", `${pl.tracks.length} tracks`));
    card.addEventListener("click", () => openDetail("playlist", pl, pl.tracks));
    grid.appendChild(card);
  });
  container.appendChild(grid);
}

function renderDetail(container) {
  if (!state.detail) { navigate("home"); return; }
  const { kind, item, tracks } = state.detail;
  const back = el("button", "back-btn", "← Back to Home");
  back.addEventListener("click", () => navigate("home"));
  container.appendChild(back);

  const hero = el("div", "detail-hero");
  hero.style.background = item.gradient;
  const cover = el("div", `detail-cover${kind === "artist" ? " circle" : ""}`, (item.title || item.name).slice(0, 2).toUpperCase());
  cover.style.background = "rgba(0,0,0,0.28)";
  const meta = el("div");
  meta.append(
    el("div", "card-sub", kind.toUpperCase()),
    el("h2", "view-title", item.title || item.name),
    el("p", "card-sub", `${tracks.length} playable tracks`)
  );
  const playBtn = el("button", "green-pill-btn", "Play");
  playBtn.style.marginTop = "12px";
  playBtn.addEventListener("click", () => playTrack(0, tracks));
  meta.appendChild(playBtn);
  hero.append(cover, meta);
  container.appendChild(hero);

  const table = el("table", "track-table");
  table.innerHTML = "<thead><tr><th>#</th><th>Title</th><th>Album</th><th>Duration</th></tr></thead>";
  const tbody = el("tbody");
  tracks.forEach((tr, i) => {
    const row = el("tr", "track-row");
    row.append(
      el("td", "", String(i + 1)),
      el("td", "", `${tr.title} — ${tr.artist}`),
      el("td", "", tr.album),
      el("td", "", formatTime(tr.duration))
    );
    row.addEventListener("click", () => playTrack(i, tracks));
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  container.appendChild(table);
}

function renderPremium(container) {
  container.appendChild(el("h2", "view-title", "Choose your Premium plan"));
  const plans = [
    { name: "Free", price: "₹0 / month", items: ["Ad-supported listening", "Local catalog preview", "Custom playlists in browser"] },
    { name: "Individual", price: "₹119 / month", items: ["Ad-free music listening", "Offline fallback playback", "High-quality audio streams"] },
    { name: "Student", price: "₹59 / month", items: ["Verified B.Tech discount", "Cancel anytime", "Full desktop & mobile web access"] },
  ];
  const grid = el("div", "plan-grid");
  plans.forEach((p) => {
    const card = el("div", "plan-card");
    const ul = el("ul");
    p.items.forEach((txt) => ul.appendChild(el("li", "", `• ${txt}`)));
    const btn = el("button", p.name === "Individual" ? "green-pill-btn" : "white-pill-btn", `Get ${p.name}`);
    btn.addEventListener("click", () => showToast(`Selected ${p.name} demo plan.`));
    card.append(el("h3", "", p.name), el("div", "card-sub", p.price), ul, btn);
    grid.appendChild(card);
  });
  container.appendChild(grid);
}

function renderSupport(container) {
  container.appendChild(el("h2", "view-title", "Support & CS508 Setup FAQ"));
  const note = el("div", "viva-note-box");
  note.style.margin = "14px 0 16px";
  note.append(
    el("strong", "", "CS508 Royalty-Free Audio & Spotify SDK Note: "),
    document.createTextNode(
      "This academic demo ships royalty-free synthesized .wav clips in ./assets/audio/ and a Web Audio API tone fallback instead of copyrighted full songs. Spotify's Client Credentials API only provides optional 30-second preview URLs; full-track streaming requires Spotify Premium and the authenticated Web Playback SDK."
    )
  );
  container.appendChild(note);

  const faqs = [
    { q: "What is the 3-tier audio sourcing priority?", a: "1) Local Project Assets (./assets/audio/*.wav or *.mp3) play first offline. 2) Admin Panel uploads play via URL.createObjectURL (or optional small-file localStorage / server disk upload). 3) Optional proxy preview URLs from server.js, falling back cleanly to the Web Audio API oscillator tone." },
    { q: "How does overlapping sound stay prevented?", a: "A single stopAllAudio() safeguard pauses the HTML5 Audio element and stops/disconnects any active Web Audio oscillator before Pause, Next, Previous, or track switches." },
    { q: "How do I enable live Spotify API search & disk uploads?", a: "Start node server.js (port 8787) with optional SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET environment variables. Admin uploads can then save validated .mp3/.wav/.ogg files directly into ./assets/audio/ via POST /api/upload-mp3." },
    { q: "Where are my custom playlists & catalog stored?", a: "All catalog edits and playlists persist inside browser localStorage under cs508_spotify_admin_state (mirrored to cs508_spotify_spa_playlists)." },
  ];
  faqs.forEach((f) => {
    const d = el("details", "faq-item");
    d.open = true;
    d.append(el("summary", "", f.q), el("p", "", f.a));
    container.appendChild(d);
  });
}

function renderDownload(container) {
  container.appendChild(el("h2", "view-title", "Download Spotify Desktop"));
  const card = el("div", "form-card");
  card.style.marginTop = "14px";
  card.append(
    el("h3", "", "Desktop Installer (Demo)"),
    el("p", "card-sub", "Experience the responsive 3-pane player right inside your browser or test the simulated installer flow below.")
  );
  const status = el("p", "card-sub", "");
  const btn = el("button", "green-pill-btn", "Download Installer");
  btn.addEventListener("click", () => {
    btn.disabled = true;
    status.textContent = "Preparing SpotifySetup-Demo.exe...";
    setTimeout(() => {
      status.textContent = "Ready! Demo download completed (simulated for CS508).";
      btn.disabled = false;
      showToast("Demo installer ready");
    }, 800);
  });
  card.append(btn, status);
  container.appendChild(card);
}

function renderAuth(container, isSignup) {
  container.appendChild(el("h2", "view-title", isSignup ? "Sign up to start listening" : "Log in to Spotify Clone"));
  const form = el("form", "form-card");
  form.style.marginTop = "14px";

  const emailLabel = el("label", "form-field", "Email address");
  const emailInput = el("input");
  emailInput.type = "email";
  emailInput.required = true;
  emailInput.placeholder = "student@srcem.ac.in";
  emailLabel.appendChild(emailInput);

  const passLabel = el("label", "form-field", "Password");
  const passInput = el("input");
  passInput.type = "password";
  passInput.required = true;
  passInput.placeholder = "Enter password (demo only)";
  passLabel.appendChild(passInput);

  if (isSignup) {
    const nameLabel = el("label", "form-field", "Full name");
    const nameInput = el("input");
    nameInput.type = "text";
    nameInput.required = true;
    nameInput.placeholder = "Pradeep Kumar";
    nameLabel.appendChild(nameInput);
    form.appendChild(nameLabel);
  }

  const submit = el("button", "green-pill-btn", isSignup ? "Sign up" : "Log in");
  submit.type = "submit";
  form.append(emailLabel, passLabel, submit);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const label = emailInput.value.split("@")[0] || "Listener";
    state.userName = label;
    document.getElementById("userGreeting").textContent = `Hi, ${label}`;
    document.getElementById("userGreeting").hidden = false;
    document.getElementById("navLoginBtn").hidden = true;
    document.getElementById("navSignupBtn").hidden = true;
    showToast(isSignup ? "Account created (demo)" : "Logged in successfully (demo)");
    navigate(isSignup ? "library" : "home");
  });
  container.appendChild(form);
}

async function checkProxyStatus() {
  state.proxyStatus = "checking";
  if (state.route === "admin") updateProxyBadgeUI();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1600);
  try {
    const res = await fetch(PROXY_CHECK_URL, { signal: controller.signal });
    state.proxyStatus = res.ok ? "online" : "offline";
  } catch (_) {
    state.proxyStatus = "offline";
  } finally {
    clearTimeout(timer);
    if (state.route === "admin") updateProxyBadgeUI();
  }
}

function updateProxyBadgeUI() {
  const badge = document.getElementById("proxyStatusBadge");
  const label = document.getElementById("proxyStatusLabel");
  if (!badge || !label) return;
  badge.classList.toggle("is-online", state.proxyStatus === "online");
  badge.classList.toggle("is-checking", state.proxyStatus === "checking");
  label.textContent =
    state.proxyStatus === "online"
      ? "Proxy Online"
      : state.proxyStatus === "checking"
      ? "Checking Proxy..."
      : "Offline Fallback";
}

function exportFullBackup() {
  const backup = {
    app: "CS508 Spotify Clone — Web Music Player",
    exportedAt: new Date().toISOString(),
    tracks: state.tracks,
    artists: state.artists,
    charts: state.charts,
    playlists: state.playlists,
    settings: state.settings,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "CS508_Spotify_Clone_Backup_0904CS241083.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Full backup (.json) exported");
}

function importFullBackup(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || ""));
      if (!data || typeof data !== "object") throw new Error("Invalid JSON object");
      if (!Array.isArray(data.tracks) || data.tracks.length === 0) throw new Error("Backup must include at least 1 track");
      if (!Array.isArray(data.artists) || !Array.isArray(data.charts) || !Array.isArray(data.playlists)) {
        throw new Error("Backup is missing artists, charts, or playlists arrays");
      }
      state.tracks = data.tracks
        .filter((t) => t && t.title && t.artist)
        .map((t, i) => normalizeTrackFromStorage(t, i));
      if (!state.tracks.length) throw new Error("No valid tracks found");
      state.artists = data.artists.filter((a) => a && a.name).map((a, i) => ({
        id: String(a.id || `imp-a-${i}`),
        name: String(a.name),
        genre: String(a.genre || "Independent"),
        accentColor: /^#[0-9a-fA-F]{6}$/.test(a.accentColor) ? a.accentColor : "#1ed760",
        gradient: a.gradient || makeGradient(a.accentColor),
      }));
      state.charts = data.charts.filter((c) => c && c.title).map((c, i) => ({
        id: String(c.id || `imp-c-${i}`),
        title: String(c.title),
        subtitle: String(c.subtitle || "Curated chart"),
        accentColor: /^#[0-9a-fA-F]{6}$/.test(c.accentColor) ? c.accentColor : "#e94560",
        gradient: c.gradient || makeGradient(c.accentColor),
      }));
      state.playlists = data.playlists.filter((p) => p && p.name).map((p, i) => ({
        id: String(p.id || `imp-p-${i}`),
        name: String(p.name),
        gradient: p.gradient || "linear-gradient(135deg,#282828,#1ed76055)",
        tracks: Array.isArray(p.tracks) ? p.tracks : [...state.tracks],
      }));
      if (data.settings && typeof data.settings === "object") {
        state.settings = {
          portfolioUrl: isSafeUrl(data.settings.portfolioUrl) ? data.settings.portfolioUrl : DEFAULT_SETTINGS.portfolioUrl,
          collegeUrl: isSafeUrl(data.settings.collegeUrl) ? data.settings.collegeUrl : DEFAULT_SETTINGS.collegeUrl,
          githubUrl: isSafeUrl(data.settings.githubUrl) ? data.settings.githubUrl : DEFAULT_SETTINGS.githubUrl,
          footerCredit: String(data.settings.footerCredit || DEFAULT_SETTINGS.footerCredit),
          accentColor: /^#[0-9a-fA-F]{6}$/.test(data.settings.accentColor) ? data.settings.accentColor : DEFAULT_SETTINGS.accentColor,
        };
      }
      saveAdminState();
      applySiteSettings();
      renderSidebarPlaylists();
      showToast("Backup restored successfully");
      renderRoute();
    } catch (err) {
      showToast(`Import failed: ${err.message}`);
    }
  };
  reader.readAsText(file);
}

function resetAllDefaults() {
  stopAllAudio(true);
  state.isPlaying = false;
  state.currentIndex = -1;
  Object.values(state.sessionAudioUrls).forEach((url) => {
    try { URL.revokeObjectURL(url); } catch (_) {}
  });
  state.sessionAudioUrls = {};
  state.pendingUploadFile = null;
  state.pendingUploadName = "";
  state.tracks = DEFAULT_TRACKS.map((t) => ({ ...t, notes: [...t.notes] }));
  state.artists = DEFAULT_ARTISTS.map((a) => ({ ...a }));
  state.charts = DEFAULT_CHARTS.map((c) => ({ ...c }));
  state.playlists = [];
  state.settings = { ...DEFAULT_SETTINGS };
  state.queue = [...state.tracks];
  syncWindowTracks();
  state.editingTrackId = null;
  state.editingChartId = null;
  state.confirmReset = false;
  try {
    localStorage.removeItem(STORAGE_ADMIN_STATE);
    localStorage.removeItem(LEGACY_STORAGE_ADMIN_STATE);
    localStorage.removeItem(STORAGE_PLAYLISTS);
  } catch (_) {}
  clearAllAudioBlobs();
  applySiteSettings();
  setSourceBadgeUI("", "synth");
  syncPlayIcons();
  updateProgressUI();
  renderSidebarPlaylists();
  showToast("All defaults restored");
  renderRoute();
}

function buildAdminField(labelText, inputEl, isFull) {
  const wrap = el("label", `admin-field${isFull ? " full" : ""}`, labelText);
  wrap.appendChild(inputEl);
  return wrap;
}

function renderAdmin(container) {
  const page = el("div", "admin-page");
  page.id = "page-admin";

  // Header
  const header = el("div", "admin-header");
  const titleGroup = el("div", "admin-title-group");
  titleGroup.append(
    el("span", "admin-kicker", "CS508 Minor Project • Pradeep Kumar (0904CS241083)"),
    el("h2", "", "Admin Panel — Full Control Center")
  );
  const actions = el("div", "admin-header-actions");
  const proxyBtn = el("button", "proxy-badge");
  proxyBtn.type = "button";
  proxyBtn.id = "proxyStatusBadge";
  proxyBtn.title = "Click to recheck http://localhost:8787/api/search?q=test";
  proxyBtn.append(el("span", "proxy-dot"), el("span", "", "Checking Proxy..."));
  proxyBtn.lastChild.id = "proxyStatusLabel";
  proxyBtn.addEventListener("click", checkProxyStatus);
  const backBtn = el("button", "admin-btn admin-btn-primary", "← Back to Player");
  backBtn.type = "button";
  backBtn.addEventListener("click", () => navigate("home"));
  actions.append(proxyBtn, backBtn);
  header.append(titleGroup, actions);
  page.appendChild(header);

  // KPI Overview Row (4 cards)
  const kpis = el("div", "admin-stats-grid");
  [
    ["Total Songs", state.tracks.length],
    ["Total Artists", state.artists.length],
    ["Total Featured Charts", state.charts.length],
    ["Total Playlists", state.playlists.length],
  ].forEach(([lbl, val]) => {
    const card = el("div", "admin-stat-card");
    card.append(el("span", "admin-stat-label", lbl), el("span", "admin-stat-value", String(val)));
    kpis.appendChild(card);
  });
  page.appendChild(kpis);

  // Tabs
  const tabs = el("div", "admin-tabs");
  [
    ["songs", "1. Songs Manager"],
    ["artists", "2. Artists Manager"],
    ["charts", "3. Featured Charts"],
    ["playlists", "4. Playlists Manager"],
    ["settings", "5. Site & Footer"],
    ["backup", "6. Backup & Report"],
  ].forEach(([key, label]) => {
    const btn = el("button", `admin-tab-btn${state.adminTab === key ? " is-active" : ""}`, label);
    btn.type = "button";
    btn.addEventListener("click", () => { state.adminTab = key; state.confirmReset = false; renderRoute(); });
    tabs.appendChild(btn);
  });
  page.appendChild(tabs);

  // Active Tab Body
  if (state.adminTab === "songs") renderAdminSongsTab(page);
  else if (state.adminTab === "artists") renderAdminArtistsTab(page);
  else if (state.adminTab === "charts") renderAdminChartsTab(page);
  else if (state.adminTab === "playlists") renderAdminPlaylistsTab(page);
  else if (state.adminTab === "settings") renderAdminSettingsTab(page);
  else renderAdminBackupTab(page);

  container.appendChild(page);
  updateProxyBadgeUI();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function uploadAudioToServer(file) {
  const res = await fetch(UPLOAD_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "X-File-Name": file.name,
    },
    body: file,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.path) {
    throw new Error(data.error || `Server returned HTTP ${res.status}`);
  }
  return data;
}

function renderAdminSongsTab(parent) {
  const editing = state.tracks.find((t) => t.id === state.editingTrackId) || null;
  const formCard = el("form", "admin-card");
  formCard.appendChild(el("h3", "", editing ? `Edit Song: ${editing.title}` : "Add New Song"));

  const grid = el("div", "admin-form-grid");
  const titleIn = el("input"); titleIn.required = true; titleIn.placeholder = "Song title"; titleIn.value = editing ? editing.title : "";
  const artistIn = el("input"); artistIn.required = true; artistIn.placeholder = "Artist name"; artistIn.value = editing ? editing.artist : "";
  const audioIn = el("input"); audioIn.placeholder = "./assets/audio/midnight-coding.wav"; audioIn.value = editing ? (editing.audioPath || "") : "";
  const coverIn = el("input"); coverIn.placeholder = "./assets/covers/midnight-coding.jpg"; coverIn.value = editing ? (editing.coverPath || "") : "";
  const previewIn = el("input"); previewIn.placeholder = "https://... (optional proxy preview_url)"; previewIn.value = editing ? (editing.previewUrl || "") : "";
  const freqIn = el("input"); freqIn.type = "number"; freqIn.min = "80"; freqIn.max = "1200"; freqIn.step = "0.01"; freqIn.value = editing ? String(editing.freq || 261.63) : "261.63";

  const colorWrap = el("div", "admin-color-row");
  const colorPick = el("input"); colorPick.type = "color"; colorPick.value = editing ? (editing.accentColor || "#1ed760") : "#1ed760";
  const colorHex = el("input"); colorHex.value = colorPick.value; colorHex.placeholder = "#1ed760";
  colorPick.addEventListener("input", () => { colorHex.value = colorPick.value; });
  colorHex.addEventListener("input", () => { if (/^#[0-9a-fA-F]{6}$/.test(colorHex.value)) colorPick.value = colorHex.value; });
  colorWrap.append(colorPick, colorHex);

  // Tier 2 Upload Box (Session Object URL + Optional small localStorage + Optional POST /api/upload-mp3)
  const uploadBox = el("div", "admin-upload-box");
  const uploadHead = el("div", "admin-upload-head");
  const uploadLabel = el("label", "admin-btn admin-file-label", "Upload Audio (.mp3 / .wav / .ogg)");
  const fileIn = document.createElement("input");
  fileIn.type = "file";
  fileIn.accept = "audio/mpeg,audio/mp3,audio/wav,audio/ogg,.mp3,.wav,.ogg";

  const uploadStatus = el("span", "card-sub", state.pendingUploadName ? `Selected: ${state.pendingUploadName}` : "Tier 2 Upload: Plays instantly via Object URL (max 10 MB).");
  const persistCheckLabel = el("label", "admin-check-label");
  const persistCheck = document.createElement("input");
  persistCheck.type = "checkbox";
  persistCheck.checked = state.pendingPersistLocal;
  persistCheck.addEventListener("change", () => { state.pendingPersistLocal = persistCheck.checked; });
  persistCheckLabel.append(persistCheck, document.createTextNode("Save small clips (≤750 KB) inside localStorage"));

  const serverSaveBtn = el("button", "admin-btn admin-btn-sm", "Save File to Server (assets/audio/)");
  serverSaveBtn.type = "button";
  serverSaveBtn.hidden = !state.pendingUploadFile;
  serverSaveBtn.addEventListener("click", async () => {
    if (!state.pendingUploadFile) return;
    serverSaveBtn.disabled = true;
    serverSaveBtn.textContent = "Uploading...";
    try {
      const result = await uploadAudioToServer(state.pendingUploadFile);
      audioIn.value = result.path;
      state.pendingUploadFile = null;
      state.pendingUploadName = "";
      serverSaveBtn.hidden = true;
      uploadStatus.textContent = `Saved to disk: ${result.path}`;
      showToast(`Saved "${result.filename}" to assets/audio/`);
    } catch (err) {
      uploadStatus.textContent = `Disk save unavailable: ${err.message} (session playback still works).`;
      showToast("Proxy offline — using session upload playback");
      serverSaveBtn.disabled = false;
      serverSaveBtn.textContent = "Save File to Server (assets/audio/)";
    }
  });

  fileIn.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    fileIn.value = "";
    if (!file) return;
    if (!/\.(mp3|wav|ogg)$/i.test(file.name)) {
      showToast("Please select a .mp3, .wav, or .ogg audio file");
      return;
    }
    if (file.size > MAX_UPLOAD_AUDIO_BYTES) {
      showToast("Audio file exceeds 10 MB limit");
      return;
    }
    state.pendingUploadFile = file;
    state.pendingUploadName = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    uploadStatus.textContent = `Ready: ${state.pendingUploadName}`;
    serverSaveBtn.hidden = false;
    if (!titleIn.value.trim()) {
      titleIn.value = file.name.replace(/\.(mp3|wav|ogg)$/i, "").replace(/[-_]+/g, " ");
    }
    // Clear existing disk path so the newly uploaded clip plays immediately on save
    audioIn.value = "";
  });

  uploadLabel.appendChild(fileIn);
  uploadHead.append(uploadLabel, serverSaveBtn);
  uploadBox.append(uploadHead, uploadStatus, persistCheckLabel);

  grid.append(
    buildAdminField("Title *", titleIn),
    buildAdminField("Artist *", artistIn),
    buildAdminField("Local Audio Path (Tier 1)", audioIn),
    buildAdminField("Cover Image Path", coverIn),
    buildAdminField("Proxy Preview URL (Tier 3 optional)", previewIn),
    buildAdminField("Fallback Frequency (Hz)", freqIn),
    buildAdminField("Accent Color", colorWrap),
    uploadBox
  );

  const btnRow = el("div", "admin-btn-row");
  const saveBtn = el("button", "admin-btn admin-btn-primary", editing ? "Update Song" : "Add Song");
  saveBtn.type = "submit";
  btnRow.appendChild(saveBtn);
  if (editing) {
    const cancel = el("button", "admin-btn", "Cancel");
    cancel.type = "button";
    cancel.addEventListener("click", () => {
      state.editingTrackId = null;
      state.pendingUploadFile = null;
      state.pendingUploadName = "";
      renderRoute();
    });
    btnRow.appendChild(cancel);
  }

  formCard.append(grid, btnRow);
  formCard.addEventListener("submit", async (e) => {
    e.preventDefault();
    const accent = /^#[0-9a-fA-F]{6}$/.test(colorHex.value.trim()) ? colorHex.value.trim() : "#1ed760";
    const freq = Math.min(1200, Math.max(80, Number(freqIn.value) || 261.63));
    const trackId = editing ? editing.id : `trk-${Date.now()}`;

    let localAudioDataUrl = editing ? (editing.localAudioDataUrl || "") : "";
    let hasStoredBlob = editing ? Boolean(editing.hasStoredBlob) : false;
    if (state.pendingUploadFile) {
      const oldBlob = state.sessionAudioUrls[trackId];
      if (oldBlob) { try { URL.revokeObjectURL(oldBlob); } catch (_) {} }
      state.sessionAudioUrls[trackId] = URL.createObjectURL(state.pendingUploadFile);

      const savedToIdb = await saveAudioBlob(trackId, state.pendingUploadFile);
      if (savedToIdb) {
        hasStoredBlob = true;
      } else {
        showToast("IndexedDB unavailable — upload plays for this session only");
      }

      if (state.pendingPersistLocal) {
        if (state.pendingUploadFile.size <= MAX_LOCALSTORAGE_AUDIO_BYTES) {
          try {
            localAudioDataUrl = await readFileAsDataUrl(state.pendingUploadFile);
          } catch (_) {
            showToast("Could not encode upload for localStorage; IndexedDB copy kept");
          }
        } else {
          showToast("Saved in IndexedDB (exceeds 750 KB localStorage copy limit)");
        }
      }
    }

    const normalizedAudioInput = normalizeLocalAudioPath(audioIn.value.trim());
    const safeAudioPath = isSafeUrl(normalizedAudioInput) ? normalizedAudioInput : "";
    const entry = {
      id: trackId,
      title: titleIn.value.trim(),
      artist: artistIn.value.trim(),
      album: editing ? editing.album : "CS508 Custom",
      duration: editing ? editing.duration : 8,
      src: safeAudioPath,
      audioPath: safeAudioPath,
      hasStoredBlob,
      sourceLabel: hasStoredBlob && !safeAudioPath ? "Uploaded (Saved)" : (safeAudioPath ? "Local Asset" : "Audio Missing"),
      cover: isSafeUrl(coverIn.value.trim()) ? coverIn.value.trim() : "",
      coverPath: isSafeUrl(coverIn.value.trim()) ? coverIn.value.trim() : "",
      previewUrl: isSafeUrl(previewIn.value.trim()) ? previewIn.value.trim() : "",
      localAudioDataUrl,
      accentColor: accent,
      gradient: makeGradient(accent),
      freq,
      notes: makeNotesFromFreq(freq),
    };

    if (editing) {
      state.tracks = state.tracks.map((t) => (t.id === editing.id ? entry : t));
      showToast(hasStoredBlob ? `Updated "${entry.title}" (saved offline)` : `Updated "${entry.title}"`);
    } else {
      state.tracks.push(entry);
      showToast(hasStoredBlob ? `Added "${entry.title}" (saved in IndexedDB)` : `Added "${entry.title}"`);
    }
    state.queue = [...state.tracks];
    state.editingTrackId = null;
    state.pendingUploadFile = null;
    state.pendingUploadName = "";

    const saveRes = saveAdminState();
    if (!saveRes.ok && saveRes.quotaExceeded) {
      // Retry without heavy data URL so metadata still persists safely
      entry.localAudioDataUrl = "";
      state.tracks = state.tracks.map((t) => (t.id === entry.id ? entry : t));
      state.queue = [...state.tracks];
      saveAdminState();
      showToast("localStorage quota reached — keeping uploaded clip for this session only");
    }
    renderRoute();
  });

  const vivaNote = el("div", "viva-note-box");
  vivaNote.append(
    el("strong", "", "CS508 Viva Note (Audio Sourcing): "),
    document.createTextNode(
      "Priority order is 1) Local Asset (./assets/audio/*.wav|.mp3) → 2) Admin Upload (URL.createObjectURL / optional localStorage / POST /api/upload-mp3) → 3) Proxy preview_url or Web Audio API tone fallback. Demo builds use royalty-free clips rather than copyrighted full tracks."
    )
  );

  const tableCard = el("div", "admin-card");
  tableCard.appendChild(el("h3", "", `All Songs (${state.tracks.length})`));
  const wrap = el("div", "admin-table-wrap");
  const table = el("table", "admin-table");
  table.innerHTML = "<thead><tr><th>Title</th><th>Artist</th><th>Source Tier</th><th>Accent</th><th>Freq (Hz)</th><th>Actions</th></tr></thead>";
  const tbody = el("tbody");
  state.tracks.forEach((tr) => {
    const row = el("tr");
    const srcMeta = getTrackSourceMeta(tr);
    const srcTd = el("td");
    srcTd.appendChild(el("span", `audio-source-badge is-${srcMeta.kind}`, srcMeta.label));

    const accentTd = el("td");
    const sw = el("span", "admin-swatch");
    sw.style.background = tr.accentColor || "#1ed760";
    accentTd.append(sw, document.createTextNode(tr.accentColor || "#1ed760"));
    const actTd = el("td");
    const btns = el("div", "admin-btn-row");
    const playBtn = el("button", "admin-btn admin-btn-sm", "Play");
    playBtn.type = "button";
    playBtn.addEventListener("click", () => {
      const idx = state.tracks.findIndex((x) => x.id === tr.id);
      playTrack(idx >= 0 ? idx : 0, state.tracks);
    });
    const editBtn = el("button", "admin-btn admin-btn-sm", "Edit");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => {
      state.editingTrackId = tr.id;
      state.pendingUploadFile = null;
      state.pendingUploadName = "";
      renderRoute();
    });
    const delBtn = el("button", "admin-btn admin-btn-danger admin-btn-sm", "Delete");
    delBtn.type = "button";
    delBtn.addEventListener("click", () => {
      if (state.tracks.length <= 1) {
        showToast("Cannot delete the last remaining track");
        return;
      }
      const playing = state.queue[state.currentIndex];
      if (playing && playing.id === tr.id) {
        stopAllAudio(true);
        state.isPlaying = false;
        syncPlayIcons();
      }
      if (state.sessionAudioUrls[tr.id]) {
        try { URL.revokeObjectURL(state.sessionAudioUrls[tr.id]); } catch (_) {}
        delete state.sessionAudioUrls[tr.id];
      }
      if (tr.hasStoredBlob) {
        deleteAudioBlob(tr.id);
      }
      state.tracks = state.tracks.filter((x) => x.id !== tr.id);
      state.queue = [...state.tracks];
      saveAdminState();
      showToast(`Deleted "${tr.title}"`);
      renderRoute();
    });
    btns.append(playBtn, editBtn, delBtn);
    actTd.appendChild(btns);
    row.append(
      el("td", "", tr.title),
      el("td", "", tr.artist),
      srcTd,
      accentTd,
      el("td", "", `${Math.round((tr.freq || (tr.notes && tr.notes[0]) || 261.63))} Hz`),
      actTd
    );
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  tableCard.appendChild(wrap);
  parent.append(formCard, vivaNote, tableCard);
}

function renderAdminArtistsTab(parent) {
  const form = el("form", "admin-card");
  form.appendChild(el("h3", "", "Add Popular Artist"));
  const grid = el("div", "admin-form-grid");
  const nameIn = el("input"); nameIn.required = true; nameIn.placeholder = "Artist name";
  const genreIn = el("input"); genreIn.required = true; genreIn.placeholder = "e.g., Indie Pop";
  const colorIn = el("input"); colorIn.type = "color"; colorIn.value = "#1ed760";
  grid.append(buildAdminField("Artist Name *", nameIn), buildAdminField("Genre *", genreIn), buildAdminField("Card Accent Color", colorIn));
  const submit = el("button", "admin-btn admin-btn-primary", "Add Artist");
  submit.type = "submit";
  form.append(grid, submit);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const artist = {
      id: `art-${Date.now()}`,
      name: nameIn.value.trim(),
      genre: genreIn.value.trim(),
      accentColor: colorIn.value,
      gradient: makeGradient(colorIn.value),
    };
    state.artists.push(artist);
    saveAdminState();
    showToast(`Added artist "${artist.name}"`);
    renderRoute();
  });

  const listCard = el("div", "admin-card");
  listCard.appendChild(el("h3", "", `Popular Artists (${state.artists.length})`));
  const wrap = el("div", "admin-table-wrap");
  const table = el("table", "admin-table");
  table.innerHTML = "<thead><tr><th>Name</th><th>Genre</th><th>Action</th></tr></thead>";
  const tbody = el("tbody");
  state.artists.forEach((a) => {
    const row = el("tr");
    const tdAct = el("td");
    const del = el("button", "admin-btn admin-btn-danger admin-btn-sm", "Remove");
    del.type = "button";
    del.addEventListener("click", () => {
      state.artists = state.artists.filter((x) => x.id !== a.id);
      saveAdminState();
      showToast(`Removed artist "${a.name}"`);
      renderRoute();
    });
    tdAct.appendChild(del);
    row.append(el("td", "", a.name), el("td", "", a.genre), tdAct);
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  listCard.appendChild(wrap);
  parent.append(form, listCard);
}

function renderAdminChartsTab(parent) {
  const editing = state.charts.find((c) => c.id === state.editingChartId) || null;
  const form = el("form", "admin-card");
  form.appendChild(el("h3", "", editing ? `Edit Chart: ${editing.title}` : "Add Featured Chart"));
  const grid = el("div", "admin-form-grid");
  const titleIn = el("input"); titleIn.required = true; titleIn.placeholder = "Chart title"; titleIn.value = editing ? editing.title : "";
  const subIn = el("input"); subIn.required = true; subIn.placeholder = "Chart subtitle"; subIn.value = editing ? editing.subtitle : "";
  const colorIn = el("input"); colorIn.type = "color"; colorIn.value = editing ? (editing.accentColor || "#e94560") : "#e94560";
  grid.append(buildAdminField("Title *", titleIn), buildAdminField("Subtitle *", subIn), buildAdminField("Gradient Accent Color", colorIn));
  const rowBtns = el("div", "admin-btn-row");
  const save = el("button", "admin-btn admin-btn-primary", editing ? "Update Chart" : "Add Chart");
  save.type = "submit";
  rowBtns.appendChild(save);
  if (editing) {
    const cancel = el("button", "admin-btn", "Cancel");
    cancel.type = "button";
    cancel.addEventListener("click", () => { state.editingChartId = null; renderRoute(); });
    rowBtns.appendChild(cancel);
  }
  form.append(grid, rowBtns);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const chart = {
      id: editing ? editing.id : `cht-${Date.now()}`,
      title: titleIn.value.trim(),
      subtitle: subIn.value.trim(),
      accentColor: colorIn.value,
      gradient: makeGradient(colorIn.value),
    };
    if (editing) {
      state.charts = state.charts.map((c) => (c.id === editing.id ? chart : c));
      showToast(`Updated chart "${chart.title}"`);
    } else {
      state.charts.push(chart);
      showToast(`Added chart "${chart.title}"`);
    }
    state.editingChartId = null;
    saveAdminState();
    renderRoute();
  });

  const listCard = el("div", "admin-card");
  listCard.appendChild(el("h3", "", `Featured Charts (${state.charts.length})`));
  const wrap = el("div", "admin-table-wrap");
  const table = el("table", "admin-table");
  table.innerHTML = "<thead><tr><th>Title</th><th>Subtitle</th><th>Actions</th></tr></thead>";
  const tbody = el("tbody");
  state.charts.forEach((c) => {
    const row = el("tr");
    const tdAct = el("td");
    const btns = el("div", "admin-btn-row");
    const ed = el("button", "admin-btn admin-btn-sm", "Edit"); ed.type = "button";
    ed.addEventListener("click", () => { state.editingChartId = c.id; renderRoute(); });
    const del = el("button", "admin-btn admin-btn-danger admin-btn-sm", "Delete"); del.type = "button";
    del.addEventListener("click", () => {
      state.charts = state.charts.filter((x) => x.id !== c.id);
      saveAdminState();
      showToast(`Deleted chart "${c.title}"`);
      renderRoute();
    });
    btns.append(ed, del);
    tdAct.appendChild(btns);
    row.append(el("td", "", c.title), el("td", "", c.subtitle), tdAct);
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  listCard.appendChild(wrap);
  parent.append(form, listCard);
}

function renderAdminPlaylistsTab(parent) {
  const card = el("div", "admin-card");
  const head = el("div", "admin-header-actions");
  head.style.justifyContent = "space-between";
  head.appendChild(el("h3", "", `User Playlists (${state.playlists.length})`));
  if (state.playlists.length) {
    const clearBtn = el("button", "admin-btn admin-btn-danger admin-btn-sm", "Clear All Custom Playlists");
    clearBtn.type = "button";
    clearBtn.addEventListener("click", () => {
      state.playlists = [];
      saveAdminState();
      renderSidebarPlaylists();
      showToast("Cleared all custom playlists");
      renderRoute();
    });
    head.appendChild(clearBtn);
  }
  card.appendChild(head);

  if (!state.playlists.length) {
    card.appendChild(el("p", "card-sub", "No custom playlists stored in localStorage yet."));
    parent.appendChild(card);
    return;
  }

  state.playlists.forEach((pl) => {
    const row = el("div", "admin-btn-row");
    row.style.cssText = "justify-content:space-between;background:#121212;padding:10px 12px;border-radius:8px;border:1px solid #262626;";
    const input = el("input");
    input.value = pl.name;
    input.style.cssText = "flex:1;min-width:160px;background:#181818;border:1px solid #383838;border-radius:6px;padding:7px 10px;color:#fff;";
    const save = el("button", "admin-btn admin-btn-primary admin-btn-sm", "Rename");
    save.type = "button";
    save.addEventListener("click", () => {
      const next = input.value.trim();
      if (!next) return;
      state.playlists = state.playlists.map((p) => (p.id === pl.id ? { ...p, name: next } : p));
      saveAdminState();
      renderSidebarPlaylists();
      showToast(`Renamed playlist to "${next}"`);
    });
    const del = el("button", "admin-btn admin-btn-danger admin-btn-sm", "Delete");
    del.type = "button";
    del.addEventListener("click", () => {
      state.playlists = state.playlists.filter((p) => p.id !== pl.id);
      saveAdminState();
      renderSidebarPlaylists();
      showToast(`Deleted playlist "${pl.name}"`);
      renderRoute();
    });
    row.append(input, save, del);
    card.appendChild(row);
  });
  parent.appendChild(card);
}

function renderAdminSettingsTab(parent) {
  const form = el("form", "admin-card");
  form.appendChild(el("h3", "", "Site & Footer Settings"));
  const grid = el("div", "admin-form-grid");
  const pIn = el("input"); pIn.value = state.settings.portfolioUrl;
  const cIn = el("input"); cIn.value = state.settings.collegeUrl;
  const gIn = el("input"); gIn.value = state.settings.githubUrl;
  const accentWrap = el("div", "admin-color-row");
  const colorPick = el("input"); colorPick.type = "color"; colorPick.value = state.settings.accentColor;
  const colorHex = el("input"); colorHex.value = state.settings.accentColor;
  colorPick.addEventListener("input", () => { colorHex.value = colorPick.value; });
  colorHex.addEventListener("input", () => { if (/^#[0-9a-fA-F]{6}$/.test(colorHex.value)) colorPick.value = colorHex.value; });
  accentWrap.append(colorPick, colorHex);
  const creditIn = el("textarea"); creditIn.rows = 2; creditIn.value = state.settings.footerCredit;

  grid.append(
    buildAdminField("Portfolio URL", pIn),
    buildAdminField("College Website URL (SRCEM Banmore)", cIn),
    buildAdminField("GitHub URL", gIn),
    buildAdminField("Global Accent Color (--green)", accentWrap),
    buildAdminField("Footer Credit Line", creditIn, true)
  );
  const saveBtn = el("button", "admin-btn admin-btn-primary", "Apply & Save Settings");
  saveBtn.type = "submit";
  form.append(grid, saveBtn);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    state.settings = {
      portfolioUrl: isSafeUrl(pIn.value.trim()) ? pIn.value.trim() : DEFAULT_SETTINGS.portfolioUrl,
      collegeUrl: isSafeUrl(cIn.value.trim()) ? cIn.value.trim() : DEFAULT_SETTINGS.collegeUrl,
      githubUrl: isSafeUrl(gIn.value.trim()) ? gIn.value.trim() : DEFAULT_SETTINGS.githubUrl,
      footerCredit: creditIn.value.trim() || DEFAULT_SETTINGS.footerCredit,
      accentColor: /^#[0-9a-fA-F]{6}$/.test(colorHex.value.trim()) ? colorHex.value.trim() : "#1ed760",
    };
    saveAdminState();
    applySiteSettings();
    showToast("Site & footer settings saved");
  });
  parent.appendChild(form);
}

function renderAdminBackupTab(parent) {
  const card = el("div", "admin-card");
  card.append(
    el("h3", "", "Backup, Restore & Project Report"),
    el("p", "card-sub", "Export or restore the full localStorage state (tracks, artists, charts, playlists, settings), open or download the CS508 report, or reset all defaults.")
  );

  const row1 = el("div", "admin-btn-row");
  const expBtn = el("button", "admin-btn admin-btn-primary", "Export Full Backup (.json)");
  expBtn.type = "button";
  expBtn.addEventListener("click", exportFullBackup);

  const impLabel = el("label", "admin-btn admin-file-label", "Import Backup (.json)");
  const impInput = document.createElement("input");
  impInput.type = "file";
  impInput.accept = "application/json,.json";
  impInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    importFullBackup(file);
    impInput.value = "";
  });
  impLabel.appendChild(impInput);
  row1.append(expBtn, impLabel);

  const row2 = el("div", "admin-btn-row");
  const openRep = el("a", "admin-btn", "Open Written File ↗");
  openRep.href = "./project-report.html";
  openRep.target = "_blank";
  openRep.rel = "noopener";
  openRep.addEventListener("click", () => showToast("Opening written report in new tab"));

  const mdBtn = el("button", "admin-btn", "Download Report (.md)");
  mdBtn.type = "button";
  mdBtn.addEventListener("click", downloadReportMarkdown);

  const resetBtn = el("button", "admin-btn admin-btn-danger", state.confirmReset ? "Click Again to Confirm Reset" : "Reset All Defaults");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => {
    if (!state.confirmReset) {
      state.confirmReset = true;
      showToast("Click Reset again to confirm");
      renderRoute();
      return;
    }
    resetAllDefaults();
  });
  row2.append(openRep, mdBtn, resetBtn);

  card.append(row1, row2);
  parent.appendChild(card);
}

function renderRoute() {
  const view = document.getElementById("routeView");
  view.innerHTML = "";
  if (state.route === "home") renderHome(view);
  else if (state.route === "search") renderSearch(view);
  else if (state.route === "library") renderLibrary(view);
  else if (state.route === "detail") renderDetail(view);
  else if (state.route === "premium") renderPremium(view);
  else if (state.route === "support") renderSupport(view);
  else if (state.route === "download") renderDownload(view);
  else if (state.route === "login") renderAuth(view, false);
  else if (state.route === "signup") renderAuth(view, true);
  else if (state.route === "admin") {
    renderAdmin(view);
    if (state.proxyStatus === "checking") checkProxyStatus();
  }
}

/* ============================================================================
 * CS508 Footer Modals & Written Report Print Helper
 * ============================================================================ */
const FOOTER_MODALS = {
  developer: {
    kicker: "Developer Profile",
    title: "Pradeep Kumar",
    description:
      "Designed and built the Spotify Clone — Web Music Player as part of the CS508 (Minor Project — Practical) curriculum using HTML5, CSS3, vanilla JavaScript, localStorage, and Web Audio API offline playback.",
    rows: [
      ["Name", "Pradeep Kumar"],
      ["Enrollment No.", "0904CS241083"],
      ["Program", "B.Tech Computer Science & Engineering"],
      ["Semester", "5th Semester"],
      ["Session", "2026–2027"],
    ],
    showReportLink: false,
  },
  college: {
    kicker: "Institution",
    title: "SRCEM Banmore (RGPV)",
    description:
      "Shri Ram College of Engineering and Management (SRCEM), Banmore is affiliated with Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal, offering undergraduate and postgraduate engineering programs.",
    rows: [
      ["College", "SRCEM Banmore"],
      ["University", "RGPV, Bhopal"],
      ["Department", "Computer Science & Engineering"],
      ["Course Code", "CS508 (Minor Project — Practical)"],
    ],
    showReportLink: false,
  },
  department: {
    kicker: "Academic Department",
    title: "CSE Department",
    description:
      "The Department of Computer Science & Engineering focuses on web technologies, software engineering, databases, and hands-on minor projects preparing students for industry and research.",
    rows: [
      ["Department", "Computer Science & Engineering"],
      ["Batch / Semester", "B.Tech 5th Semester"],
      ["Subject", "CS508 — Minor Project (Practical)"],
      ["Guide", "Prof. Preeti Jain (Asst. Professor)"],
    ],
    showReportLink: false,
  },
  guide: {
    kicker: "Project Guide",
    title: "Prof. Preeti Jain",
    description:
      "Assistant Professor, Department of Computer Science & Engineering, SRCEM Banmore (RGPV). Guided the architecture, modular code structure, responsive UI standards, and consolidated documentation for this CS508 Minor Project.",
    rows: [
      ["Faculty Name", "Prof. Preeti Jain"],
      ["Designation", "Asst. Professor"],
      ["Role", "CS508 Minor Project Guide"],
      ["Institution", "SRCEM Banmore (RGPV)"],
    ],
    showReportLink: false,
  },
  submission: {
    kicker: "Evaluation & Submission",
    title: "CS508 Submission Details",
    description:
      "Complete submission metadata for the consolidated CS508 (Minor Project — Practical) demonstration and written project file.",
    rows: [
      ["Project Title", "Spotify Clone — Web Music Player"],
      ["Subject", "CS508 (Minor Project — Practical)"],
      ["Submitted By", "Pradeep Kumar (0904CS241083)"],
      ["Submitted To", "Prof. Preeti Jain (Asst. Professor)"],
      ["Academic Session", "2026–2027"],
      ["Institution", "SRCEM Banmore (RGPV)"],
    ],
    showReportLink: true,
  },
  legal: {
    kicker: "Academic Notice",
    title: "Legal Disclaimer",
    description:
      "This Spotify Clone web music player is an educational demonstration created exclusively for CS508 (Minor Project — Practical) at SRCEM Banmore (RGPV). Demo builds use royalty-free generated .wav clips or Web Audio API tones rather than copyrighted full tracks. It is not affiliated with Spotify AB.",
    rows: [
      ["Purpose", "Academic Demonstration (CS508)"],
      ["Audio Pipeline", "Local Assets → Uploads → Proxy Preview → Web Audio API"],
      ["SDK / Preview Limit", "Client Credentials only offers optional 30s previews"],
      ["Attribution", "Pradeep Kumar (0904CS241083)"],
    ],
    showReportLink: false,
  },
  privacy: {
    kicker: "Client-Side Storage",
    title: "Privacy Notice",
    description:
      "This demo runs locally in your browser. Custom playlists are stored strictly inside your browser's localStorage and are never uploaded to external servers. Demo login forms do not save passwords.",
    rows: [
      ["Storage Key", "cs508_spotify_spa_playlists"],
      ["Passwords Stored", "None (demo navigation only)"],
      ["External Tracking", "None"],
    ],
    showReportLink: false,
  },
};

function openInfoModal(key) {
  const data = FOOTER_MODALS[key];
  const backdrop = document.getElementById("infoModalBackdrop");
  if (!data || !backdrop) return;

  document.getElementById("infoModalKicker").textContent = data.kicker;
  document.getElementById("infoModalTitle").textContent = data.title;
  document.getElementById("infoModalDesc").textContent = data.description;

  const list = document.getElementById("infoModalList");
  list.innerHTML = "";
  data.rows.forEach(([label, value]) => {
    const row = el("div", "info-modal-row");
    row.append(el("dt", "", label), el("dd", "", value));
    list.appendChild(row);
  });

  document.getElementById("infoModalReportLink").hidden = !data.showReportLink;
  backdrop.hidden = false;
  document.getElementById("infoModalClose").focus();
}

function closeInfoModal() {
  const backdrop = document.getElementById("infoModalBackdrop");
  if (backdrop) backdrop.hidden = true;
}

function buildReportMarkdown() {
  return [
    "# Spotify Clone — Web Music Player",
    "",
    "**Subject:** CS508 (Minor Project — Practical)",
    "**Submitted By:** Pradeep Kumar (Enrollment No.: 0904CS241083)",
    "**Program:** B.Tech Computer Science & Engineering (5th Semester)",
    "**Academic Session:** 2026–2027",
    "**Institution:** SRCEM Banmore (RGPV)",
    "**Project Guide:** Prof. Preeti Jain (Asst. Professor)",
    "",
    "---",
    "",
    "## 1. Cover Page",
    "- **Project Title:** Spotify Clone — Web Music Player",
    "- **Tech Stack:** HTML5, CSS3, ES6 Vanilla JavaScript, localStorage, Web Audio API, optional Node.js Proxy",
    "- **Student / Developer:** Pradeep Kumar (0904CS241083)",
    "- **Program & Semester:** B.Tech Computer Science & Engineering (5th Semester), Session 2026–2027",
    "- **Institution:** SRCEM Banmore (RGPV)",
    "- **Project Guide:** Prof. Preeti Jain (Asst. Professor)",
    "- **Subject:** CS508 (Minor Project — Practical)",
    "",
    "## 2. Project Declaration",
    "I, Pradeep Kumar (Enrollment No. 0904CS241083), a student of B.Tech Computer Science & Engineering (5th Semester) at SRCEM Banmore (RGPV), hereby declare that the minor project report titled \"Spotify Clone — Web Music Player\" submitted for CS508 (Minor Project — Practical) during the Academic Session 2026–2027 is my original work carried out under the guidance of Prof. Preeti Jain (Asst. Professor).",
    "",
    "- **Date:** December 21, 2026",
    "- **Place:** SRCEM Banmore (RGPV)",
    "",
    "## 3. Acknowledgement",
    "I sincerely thank Prof. Preeti Jain (Asst. Professor), Department of Computer Science & Engineering, SRCEM Banmore (RGPV), for her continuous guidance and timely reviews throughout this CS508 Minor Project. I also thank the CSE faculty, laboratory staff, and peers for their encouragement and support.",
    "",
    "## 4. Abstract",
    "The Spotify Clone — Web Music Player is a responsive, multi-view Single-Page Application (SPA) built using semantic HTML5, modern CSS3, and modular ES6 JavaScript. It delivers a dark three-pane desktop interface (Library sidebar, 9-route center stage, and dynamic Right Now Playing inspector) above a persistent bottom playback bar. Custom playlists persist offline in browser localStorage, and a built-in Web Audio API triangle-wave synthesizer ensures uninterrupted seekable playback offline during viva demonstrations. An optional Node.js Client Credentials proxy (server.js) supports live Spotify Web API search without exposing secrets in client code.",
    "",
    "## 5. Table of Contents",
    "1. Cover Page — Page 1",
    "2. Project Declaration — Page 2",
    "3. Acknowledgement — Page 3",
    "4. Abstract — Page 4",
    "5. Table of Contents — Page 5",
    "6. List of Screenshots (5 Unique Views) — Pages 6–8",
    "7. List of Tables — Pages 9–10",
    "8. Main Modules Codes Summary & Structure — Pages 11–50",
    "9. Thanking Note — Page 51",
    "",
    "## 6. List of Screenshots (5 Unique Views — Duplicates Excluded)",
    "| Fig. No. | Caption / UI State | File Name | Viva Note |",
    "| --- | --- | --- | --- |",
    "| Fig. 6.1 | Home View (Top Nav, Search Bar, Library Sidebar, Trending Songs) | Screenshot 2026-12-21 204714.jpg | 3-pane desktop dark shell and search pill |",
    "| Fig. 6.2 | Popular Artists Grid & Albums Section | Screenshot 2026-12-21 204737.jpg | Circular artist cards opening detail views |",
    "| Fig. 6.3 | Featured Charts (Top Songs Global/India, Top 50) & Right Discovery Panel | Screenshot 2026-12-21 204957.png | Gradient charts and live inspector |",
    "| Fig. 6.4 | Footer Links, Social Icons & Right Discovery Panel | Screenshot 2026-12-21 205025.png | 4-column academic footer scoped above player |",
    "| Fig. 6.5 | Scrolled Featured Charts & Library Controls | Screenshot 2026-12-21 204924.png | Independent panel scrolling with auto-hide scrollbar |",
    "",
    "## 7. List of Tables",
    "- **Table 7.1:** System & Stack Specification",
    "- **Table 7.2:** SPA Route Matrix (data-route: home, search, library, detail, premium, support, download, login, signup)",
    "- **Table 7.3:** Functional Test Cases",
    "- **Table 7.4:** Linked Footer Pages Matrix",
    "- **Table 7.5:** Main Modules Page-Budget Allocation (Target: 40–60 pages)",
    "- **Table 7.6:** Color Palette & Contrast Specification",
    "",
    "## 8. Main Modules Codes Summary & Structure (Target: 40–60 Pages)",
    "- **8.1 Module 1 (`index.html`, ~8 pages):** Top navigation bar, 3-pane workspace, `#routeView` stage, academic footer, download buttons, and bottom audio player markup.",
    "- **8.2 Module 2 (`style.css`, ~10 pages):** Dark Spotify theme (`#000000`, `#121212`, `#181818`, `#282828`, `#1ed760`), hover badges, modal dialogs, and responsive rules.",
    "- **8.3 Module 3 (`script.js`, ~12 pages):** 9-route SPA navigation, safe DOM builders, live search filter, `localStorage` playlists, Web Audio API offline synth, and client-side Blob `.md` exporter.",
    "- **8.4 Module 4 (`server.js`, ~4 pages):** Optional Node.js Client Credentials proxy for live Spotify Web API search with token caching.",
    "- **8.5 Module 5 (`shared-footer.css`, `shared-nav.js`, `project-report.html`, `portfolio.html`, `college.html`, `guide.html`, ~6 pages):** Linked academic pages and print stylesheet.",
    "",
    "> **Packaging Note:** Exclude `node_modules/` and `.env` when distributing the source archive.",
    "",
    "> **Audio Sourcing & Viva Disclaimer:** This CS508 demo ships royalty-free synthesized `.wav` clips in `./assets/audio/` and a built-in Web Audio API tone fallback instead of copyrighted full tracks. Playback strictly prioritizes: (1) Local Project Assets, (2) Admin Panel Uploads (via `URL.createObjectURL`, optional small-file `localStorage`, or optional `POST /api/upload-mp3` in `server.js`), and (3) optional Spotify proxy `preview_url` clips or Web Audio API synthesis. Spotify's Client Credentials API only exposes optional 30-second previews; full-track playback requires Spotify Premium and the authenticated Web Playback SDK.",
    "",
    "## 9. Thanking Note",
    "Thank you to Prof. Preeti Jain (Asst. Professor), the Department of Computer Science & Engineering, and the examiners at SRCEM Banmore (RGPV) for evaluating this CS508 (Minor Project — Practical) submission.",
    "",
    "— Pradeep Kumar (Enrollment No.: 0904CS241083), B.Tech CSE (5th Semester), Session 2026–2027",
    "",
  ].join("\n");
}

function downloadReportMarkdown() {
  // Pure client-side download via Blob + Object URL (works offline, Live Server, and GitHub Pages)
  const markdown = buildReportMarkdown();
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CS508_Spotify_Clone_Report_0904CS241083.md";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Report (.md) downloaded");
}

function printReportFile() {
  // Print ./project-report.html cleanly using a hidden iframe (avoids popup blockers)
  const existing = document.getElementById("cs508PrintFrame");
  if (existing) existing.remove();

  const frame = document.createElement("iframe");
  frame.id = "cs508PrintFrame";
  frame.src = "./project-report.html";
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  frame.addEventListener("load", () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
      showToast("Opening print-to-PDF dialog for report");
    } catch (_) {
      window.print();
    }
  });
  document.body.appendChild(frame);
}

function initFooterControls() {
  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openInfoModal(btn.getAttribute("data-modal")));
  });

  const backdrop = document.getElementById("infoModalBackdrop");
  document.getElementById("infoModalClose")?.addEventListener("click", closeInfoModal);
  document.getElementById("infoModalDone")?.addEventListener("click", closeInfoModal);
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeInfoModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop && !backdrop.hidden) closeInfoModal();
  });

  document.getElementById("printReportBtn")?.addEventListener("click", printReportFile);
  document.querySelectorAll("[data-download-md]").forEach((btn) => {
    btn.addEventListener("click", downloadReportMarkdown);
  });
  document.querySelectorAll("[data-download-zip]").forEach((link) => {
    link.addEventListener("click", () => showToast("Downloading source archive (.zip)"));
  });
  document.querySelectorAll("[data-open-report]").forEach((link) => {
    link.addEventListener("click", () => showToast("Opening written report in new tab"));
  });
  document.getElementById("footerSupportBtn")?.addEventListener("click", () => navigate("support"));
  document.getElementById("footerLangBtn")?.addEventListener("click", () => showToast("Language: English"));
}

function init() {
  loadPlaylists();
  renderSidebarPlaylists();
  syncSlider(document.getElementById("volumeBar"), state.volume, 1);

  document.querySelectorAll("[data-route]").forEach((node) => {
    node.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(node.getAttribute("data-route"));
    });
  });

  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    clearBtn.hidden = !state.query;
    navigate(state.query.trim() ? "search" : "home");
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && searchInput.value.trim()) {
      e.preventDefault();
      playAnySongByQuery(searchInput.value);
    }
  });
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    clearBtn.hidden = true;
    navigate("home");
  });

  document.getElementById("inspectorSearchBtn").addEventListener("click", () => searchInput.focus());
  document.getElementById("quickCreateBtn").addEventListener("click", () => { createPlaylist(); navigate("library"); });
  document.getElementById("langBtn").addEventListener("click", () => showToast("Language: English"));
  document.getElementById("playPauseBtn").addEventListener("click", togglePlayPause);
  document.getElementById("prevBtn").addEventListener("click", () => playTrack(state.currentIndex <= 0 ? state.queue.length - 1 : state.currentIndex - 1));
  document.getElementById("nextBtn").addEventListener("click", () => playTrack(state.currentIndex + 1));
  document.getElementById("seekBar").addEventListener("input", (e) => {
    const pct = Number(e.target.value);
    const nextSec = state.duration > 0 ? (pct / 100) * state.duration : 0;
    state.currentTime = nextSec;
    if (state.activeEngine === "html5" && state.audioEl) {
      try { state.audioEl.currentTime = nextSec; } catch (_) {}
    }
    updateProgressUI();
  });
  document.getElementById("volumeBar").addEventListener("input", (e) => {
    state.volume = Number(e.target.value);
    if (state.audioEl) state.audioEl.volume = state.volume;
    if (state.synthGain) state.synthGain.gain.value = state.volume * 0.14;
    syncSlider(e.target, state.volume, 1);
  });

  initFooterControls();
  renderRoute();
}

function renderAdminAll() {
  if (state.route === "admin") {
    renderRoute();
  }
}

function addTrackSafe(trackInput) {
  window.tracks = Array.isArray(window.tracks) ? window.tracks : state.tracks;
  const normalized = normalizeTrackFromStorage(trackInput, window.tracks.length);
  window.tracks.push(normalized);
  if (state.tracks !== window.tracks) {
    state.tracks = window.tracks;
  }
  state.queue = [...window.tracks];
  saveAdminState();
  if (typeof renderHome === "function") renderHome();
  if (typeof renderAdminAll === "function") renderAdminAll();
  if (typeof playTrack === "function") playTrack(window.tracks.length - 1, window.tracks);
  return normalized;
}

async function playAnySongByQuery(query) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) {
    showToast("Please enter a song or artist name to search");
    return false;
  }
  const qLower = cleanQuery.toLowerCase();
  window.tracks = Array.isArray(window.tracks) ? window.tracks : state.tracks;

  // Tier 1: Local & Admin Catalog match (title or artist)
  const localIdx = window.tracks.findIndex((t) =>
    `${t.title || ""} ${t.artist || ""}`.toLowerCase().includes(qLower)
  );
  if (localIdx >= 0) {
    state.tracks = window.tracks;
    state.queue = [...window.tracks];
    await playTrack(localIdx, window.tracks);
    return true;
  }

  // Tier 2: Optional Proxy Search (legal 30s previewUrl)
  const proxyBase = String(window.PROXY_BASE || "http://localhost:8787").replace(/\/+$/, "");
  showToast(`Searching online preview for "${cleanQuery}"...`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);
  try {
    const res = await fetch(`${proxyBase}/api/search?q=${encodeURIComponent(cleanQuery)}`, {
      signal: controller.signal,
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data && data.tracks)
          ? data.tracks
          : Array.isArray(data && data.items)
            ? data.items
            : [];
      const match = items.find((item) => {
        const pUrl = item && (item.previewUrl || item.preview_url);
        return typeof pUrl === "string" && /^https?:\/\//i.test(pUrl.trim());
      });
      if (match) {
        const previewUrl = String(match.previewUrl || match.preview_url).trim();
        const coverRaw = match.cover || match.imageUrl || (match.album && match.album.images && match.album.images[0] && match.album.images[0].url) || "";
        const artistRaw = Array.isArray(match.artists)
          ? match.artists.map((a) => (typeof a === "string" ? a : a && a.name)).filter(Boolean).join(", ")
          : String(match.artist || "Online Artist");
        const tempTrack = {
          id: `prv-${Date.now()}`,
          title: String(match.title || match.name || cleanQuery),
          artist: artistRaw || "Online Artist",
          album: "Online Preview",
          duration: 30,
          cover: isSafeUrl(coverRaw) ? coverRaw : "",
          coverPath: isSafeUrl(coverRaw) ? coverRaw : "",
          src: previewUrl,
          audioPath: "",
          previewUrl,
          hasStoredBlob: false,
          sourceLabel: "Online Preview",
          accentColor: "#7c3aed",
          gradient: makeGradient("#7c3aed"),
          freq: 261.63,
          notes: makeNotesFromFreq(261.63),
        };
        window.tracks.push(tempTrack);
        state.tracks = window.tracks;
        state.queue = [...window.tracks];
        if (typeof renderHome === "function") renderHome();
        await playTrack(window.tracks.length - 1, window.tracks);
        showToast(`Playing online preview: "${tempTrack.title}"`);
        return true;
      }
    }
  } catch (_) {
    // Proxy unreachable — fall through cleanly to Tier 3 message
  } finally {
    clearTimeout(timer);
  }

  // Tier 3: Clean Fallback — no automatic Web Audio oscillator beep
  stopAllAudio(false);
  state.isPlaying = false;
  syncPlayIcons();
  setSourceBadgeUI("Audio Missing", "missing");
  showToast(`"${cleanQuery}" ka playable source nahi mila — Admin Console me MP3 upload karein.`);
  return false;
}

window.PROXY_BASE = window.PROXY_BASE || "http://localhost:8787";
window.openAudioDB = openAudioDB;
window.saveAudioBlob = saveAudioBlob;
window.getAudioBlob = getAudioBlob;
window.deleteAudioBlob = deleteAudioBlob;
window.renderHome = renderHome;
window.renderAdminAll = renderAdminAll;
window.playTrack = playTrack;
window.addTrackSafe = addTrackSafe;
window.playAnySongByQuery = playAnySongByQuery;

document.addEventListener("DOMContentLoaded", init);
