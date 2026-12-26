/* ============================================================================
 * CS508 Minor Project — Spotify Clone (Zero-Dependency Node.js Proxy Server)
 * Author: Pradeep Kumar (0904CS241083) | B.Tech CSE 5th Semester
 * Institution: SRCEM Banmore (RGPV) | Guide: Prof. Preeti Jain
 * Module: server.js — Client Credentials OAuth, /api/search Proxy,
 *                     & Safe POST /api/upload-mp3 Audio Asset Handler
 * Run: SPOTIFY_CLIENT_ID=xxx SPOTIFY_CLIENT_SECRET=yyy node server.js
 * ============================================================================ */

const fs = require("fs");
const http = require("http");
const https = require("https");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT) || 8787;
const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "";
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB hard limit
const AUDIO_DIR = path.resolve(__dirname, "assets", "audio");
const ALLOWED_EXTENSIONS = new Set([".mp3", ".wav", ".ogg"]);

// Ensure assets/audio directory exists before handling uploads
fs.mkdirSync(AUDIO_DIR, { recursive: true });

// In-memory access token cache (refreshed ~30 seconds before expiry)
let cachedToken = null;
let tokenExpiresAt = 0;

// Helper: send safe CORS headers strictly for local development origins
function setCorsHeaders(req, res) {
  const origin = req.headers.origin || "";
  const isLocalOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  if (isLocalOrigin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-File-Name");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

// Helper: sanitize audio filename and prevent path traversal
function sanitizeAudioFilename(rawName) {
  const base = path.basename(String(rawName || "")).trim();
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return null;
  }
  const stem = path
    .basename(base, ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_.]+|[-_.]+$/g, "")
    .slice(0, 64);

  if (!stem) return null;
  return `${stem}${ext}`;
}

// Helper: verify binary audio magic bytes match the declared extension
function hasValidAudioSignature(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (ext === ".mp3") {
    const isId3 = buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33; // "ID3"
    const isMpegFrame = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
    return isId3 || isMpegFrame;
  }
  if (ext === ".wav") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WAVE"
    );
  }
  if (ext === ".ogg") {
    return buffer.subarray(0, 4).toString("ascii") === "OggS";
  }
  return false;
}

// Helper: read raw request body safely with an enforced byte limit
function readRequestBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;

    req.on("data", (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        const err = new Error("Payload exceeds 10 MB upload limit.");
        err.statusCode = 413;
        req.destroy();
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (!aborted) resolve(Buffer.concat(chunks));
    });

    req.on("error", (err) => {
      if (!aborted) reject(err);
    });
  });
}

// Helper: perform a lightweight HTTPS request and parse JSON response
function httpsRequestJson(options, postBody = null) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        try {
          const parsed = JSON.parse(body || "{}");
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(`Upstream HTTP ${res.statusCode}`));
          }
        } catch (err) {
          reject(err);
        }
      });
    });

    req.on("error", reject);
    if (postBody) req.write(postBody);
    req.end();
  });
}

// Obtain and cache a Spotify Client Credentials access token in memory
async function getSpotifyAccessToken() {
  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt) {
    return cachedToken;
  }

  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error("Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET");
  }

  const basicAuth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");
  const payload = "grant_type=client_credentials";

  const data = await httpsRequestJson(
    {
      hostname: "accounts.spotify.com",
      path: "/api/token",
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(payload),
      },
    },
    payload
  );

  cachedToken = data.access_token;
  // Refresh 30 seconds before official expiry to avoid mid-request 401 errors
  const ttlMs = Math.max(60, Number(data.expires_in) - 30) * 1000;
  tokenExpiresAt = now + ttlMs;
  return cachedToken;
}

// Handle /api/search?q=<query> proxy requests to Spotify Web API
async function handleSearch(req, res, parsedUrl) {
  const rawQuery = (parsedUrl.searchParams.get("q") || "").trim();
  if (!rawQuery || rawQuery.length > 120) {
    sendJson(res, 400, { error: "Query parameter q is required (1-120 chars)." });
    return;
  }

  try {
    const token = await getSpotifyAccessToken();
    const apiPath = `/v1/search?q=${encodeURIComponent(rawQuery)}&type=track,artist&limit=10`;
    const result = await httpsRequestJson({
      hostname: "api.spotify.com",
      path: apiPath,
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const tracks = (result.tracks?.items || []).map((t) => ({
      id: t.id,
      title: t.name,
      artist: Array.isArray(t.artists) ? t.artists.map((a) => a.name).join(", ") : "",
      album: t.album?.name || "",
      previewUrl: t.preview_url || "",
      imageUrl: t.album?.images?.[0]?.url || "",
      duration: Math.round((Number(t.duration_ms) || 30000) / 1000),
    }));

    sendJson(res, 200, {
      tracks,
      artists: result.artists?.items || [],
      note: "Spotify Web API Client Credentials returns optional 30-second previewUrl clips; full tracks require Spotify Premium + Web Playback SDK.",
    });
  } catch (err) {
    sendJson(res, 503, {
      error: "Spotify API unavailable. Frontend should use local assets or Web Audio fallback.",
      fallback: true,
    });
  }
}

// Handle POST /api/upload-mp3 (supports JSON { filename, dataBase64 } or raw binary + X-File-Name)
async function handleUploadAudio(req, res) {
  try {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    let rawFilename = "";
    let fileBuffer = null;

    if (contentType.includes("application/json")) {
      // Allow base64 overhead (~34%) while still capping decoded file at MAX_UPLOAD_BYTES
      const bodyBuf = await readRequestBody(req, Math.ceil(MAX_UPLOAD_BYTES * 1.4));
      let parsed;
      try {
        parsed = JSON.parse(bodyBuf.toString("utf8") || "{}");
      } catch (_) {
        sendJson(res, 400, { error: "Invalid JSON body." });
        return;
      }
      rawFilename = String(parsed.filename || "");
      const base64Data = String(parsed.dataBase64 || "").replace(/^data:[^;]+;base64,/i, "");
      if (!base64Data) {
        sendJson(res, 400, { error: "Missing audio dataBase64 field." });
        return;
      }
      fileBuffer = Buffer.from(base64Data, "base64");
    } else {
      rawFilename = String(req.headers["x-file-name"] || "");
      fileBuffer = await readRequestBody(req, MAX_UPLOAD_BYTES);
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      sendJson(res, 400, { error: "Audio file payload is empty." });
      return;
    }
    if (fileBuffer.length > MAX_UPLOAD_BYTES) {
      sendJson(res, 413, { error: "Audio file exceeds 10 MB limit." });
      return;
    }

    const safeName = sanitizeAudioFilename(rawFilename);
    if (!safeName) {
      sendJson(res, 400, { error: "Invalid filename. Only .mp3, .wav, and .ogg files are allowed." });
      return;
    }

    const ext = path.extname(safeName).toLowerCase();
    if (!hasValidAudioSignature(fileBuffer, ext)) {
      sendJson(res, 400, { error: "Uploaded file contents do not match a valid MP3/WAV/OGG header." });
      return;
    }

    const targetPath = path.resolve(AUDIO_DIR, safeName);
    if (!targetPath.startsWith(AUDIO_DIR + path.sep)) {
      sendJson(res, 400, { error: "Invalid target file path." });
      return;
    }

    await fs.promises.mkdir(AUDIO_DIR, { recursive: true });
    await fs.promises.writeFile(targetPath, fileBuffer);

    sendJson(res, 201, {
      ok: true,
      filename: safeName,
      path: `./assets/audio/${safeName}`,
      size: fileBuffer.length,
    });
  } catch (err) {
    const code = err && err.statusCode === 413 ? 413 : 500;
    sendJson(res, code, {
      error: code === 413 ? "Audio file exceeds 10 MB limit." : "Failed to save uploaded audio file.",
    });
  }
}

// Handle GET /api/audio-files — list local assets currently stored in assets/audio/
async function handleListAudioFiles(req, res) {
  try {
    const entries = await fs.promises.readdir(AUDIO_DIR, { withFileTypes: true });
    const files = entries
      .filter((entry) => entry.isFile() && ALLOWED_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => ({
        filename: entry.name,
        path: `./assets/audio/${entry.name}`,
      }))
      .sort((a, b) => a.filename.localeCompare(b.filename));
    sendJson(res, 200, { files });
  } catch (_) {
    sendJson(res, 200, { files: [] });
  }
}

// Create zero-dependency HTTP server on localhost:8787
const server = http.createServer((req, res) => {
  setCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (parsedUrl.pathname === "/api/search" && req.method === "GET") {
    handleSearch(req, res, parsedUrl);
    return;
  }

  if (parsedUrl.pathname === "/api/upload-mp3" && req.method === "POST") {
    handleUploadAudio(req, res);
    return;
  }

  if (parsedUrl.pathname === "/api/audio-files" && req.method === "GET") {
    handleListAudioFiles(req, res);
    return;
  }

  if (parsedUrl.pathname === "/api/health" && req.method === "GET") {
    sendJson(res, 200, {
      ok: true,
      configured: Boolean(CLIENT_ID && CLIENT_SECRET),
      uploadEndpoint: "/api/upload-mp3",
      maxUploadBytes: MAX_UPLOAD_BYTES,
    });
    return;
  }

  sendJson(res, 404, { error: "Route not found" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Spotify Clone CS508 proxy running at http://localhost:${PORT}`);
  console.log(`Local audio uploads enabled at POST http://localhost:${PORT}/api/upload-mp3 -> ${AUDIO_DIR}`);
  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.log("Notice: Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET for live Spotify search results.");
  }
});
