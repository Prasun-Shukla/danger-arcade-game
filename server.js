'use strict';

/*
 * DANGER - Unified HTTP Preview + Production WebSocket 1v1 Relay Server
 * ---------------------------------------------------------------------
 * Ready for Render (PORT from env, bound to 0.0.0.0, CORS / origin checks,
 * Quick Match queue, Custom private rooms, state sync & stale room cleanup).
 *
 * Local launcher note: launch-danger.bat sets PORT=8080 explicitly and checks
 * GET /health for service === "danger-unified-server".
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

let WebSocketServer;
try {
  ({ WebSocketServer } = require('ws'));
} catch (err) {
  console.error('[DANGER Server] Missing dependency "ws". Run: npm install');
  process.exit(1);
}

const ROOT_DIR = __dirname;
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;
const HOST = process.env.HOST ? String(process.env.HOST).trim() : '0.0.0.0';
const ALLOWED_ORIGIN_RAW = String(process.env.ALLOWED_ORIGIN || '').trim();
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SERVICE_ID = 'danger-unified-server';
const DEFAULT_MAP_ID = 'emerald_turf';
const DEFAULT_ARENA_THEME = 'day_turf';
const DEFAULT_ROUND_DURATION_SEC = 90;
const DEFAULT_MULTI_MATCH_DURATION_MS = 300000; // 5 min default for FFA & 2v2 timed matches
const VALID_MATCH_DURATIONS_MS = new Set([180000, 300000, 600000, 1200000]); // 3, 5, 10, 20 min
const DEFAULT_INTRO_BUFFER_MS = 3400;
const MAP_ORDER = Object.freeze([
  'emerald_turf',
  'ice_glacier',
  'desert_canyon',
  'magma_keep',
  'neon_rooftop',
  'jungle_ruins',
]);
const MAP_ID_ALIASES = Object.freeze({
  glacial_grid: 'ice_glacier',
  void_reactor: 'desert_canyon',
  molten_foundry: 'magma_keep',
  cyber_stadium: 'neon_rooftop',
  overgrown_dome: 'jungle_ruins',
});
const VALID_MAP_IDS = new Set(MAP_ORDER);
const VALID_ARENA_THEMES = new Set(['day_turf']);
const VALID_MATCH_MODES = new Set(['1v1', '2v2', 'ffa']);
const VALID_SLOTS = new Set(['blue', 'cyan', 'red', 'orange']);
const VALID_BEST_OF = new Set([3, 5, 7]);
const STALE_ROOM_MS = 10 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 60 * 1000;
const HEARTBEAT_INTERVAL_MS = 30 * 1000;
const MAX_PAYLOAD_BYTES = 16384;
const MAX_WS_BUFFERED_BYTES = 16384; // drop intermediate state relays if a slow client backs up

function sanitizeMatchMode(raw) {
  const m = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return VALID_MATCH_MODES.has(m) ? m : '1v1';
}

function sanitizeMatchDurationMs(raw) {
  const n = Math.floor(Number(raw));
  return VALID_MATCH_DURATIONS_MS.has(n) ? n : DEFAULT_MULTI_MATCH_DURATION_MS;
}

function getEffectiveDurationMsForRoom(room) {
  const mode = room && room.matchMode ? room.matchMode : '1v1';
  if (mode === '2v2' || mode === 'ffa') {
    return sanitizeMatchDurationMs(room && room.matchDurationMs);
  }
  return DEFAULT_ROUND_DURATION_SEC * 1000;
}

function getMaxPlayersForMode(matchMode) {
  return matchMode === '1v1' ? 2 : 4;
}

function getSlotOrderForMode(matchMode) {
  if (matchMode === '2v2') return ['blue', 'red', 'cyan', 'orange'];
  if (matchMode === 'ffa') return ['blue', 'cyan', 'red', 'orange'];
  return ['blue', 'red'];
}

function getSlotMeta(slot, matchMode = '1v1') {
  if (matchMode === '1v1') {
    if (slot === 'red') return { slot: 'red', slotIndex: 1, label: 'P2', team: 'red' };
    return { slot: 'blue', slotIndex: 0, label: 'P1', team: 'blue' };
  }
  const map = {
    blue: { slot: 'blue', slotIndex: 0, label: 'P1', team: matchMode === 'ffa' ? 'blue' : 'blue' },
    cyan: { slot: 'cyan', slotIndex: 1, label: 'P2', team: matchMode === 'ffa' ? 'cyan' : 'blue' },
    red: { slot: 'red', slotIndex: 2, label: 'P3', team: matchMode === 'ffa' ? 'red' : 'red' },
    orange: { slot: 'orange', slotIndex: 3, label: 'P4', team: matchMode === 'ffa' ? 'orange' : 'red' },
  };
  return map[slot] || map.blue;
}

function pickNextSlot(room) {
  const order = getSlotOrderForMode(room.matchMode || '1v1');
  for (const s of order) {
    if (!room.players.has(s)) return s;
  }
  return null;
}

function buildRoomRoster(room) {
  const mode = room.matchMode || '1v1';
  const hostSlot = room.hostSlot || 'blue';
  const list = [];
  for (const [slot, entry] of room.players.entries()) {
    const meta = getSlotMeta(slot, mode);
    list.push({
      slot,
      slotIndex: meta.slotIndex,
      label: meta.label,
      team: meta.team,
      playerName: entry.playerName || meta.label,
      kartId: entry.kartId || 'default',
      ready: Boolean(entry.ready),
      isHost: slot === hostSlot,
    });
  }
  list.sort((a, b) => a.slotIndex - b.slotIndex);
  return list;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeOriginEntry(raw) {
  let clean = String(raw || '').trim().replace(/^['"]+|['"]+$/g, '').trim();
  if (!clean) return '';
  if (clean === '*') return '*';
  if (clean.startsWith('https://*.') || clean.startsWith('http://*.')) {
    clean = clean.replace(/^https?:\/\//, '');
  }
  if (clean.startsWith('*.')) {
    return clean.replace(/\/+.*$/, '').toLowerCase();
  }
  try {
    const parsed = new URL(clean.includes('://') ? clean : `https://${clean}`);
    return parsed.origin.toLowerCase();
  } catch (_) {
    return clean.replace(/\/+$/, '').toLowerCase();
  }
}

const ALLOWED_ORIGINS = ALLOWED_ORIGIN_RAW
  ? ALLOWED_ORIGIN_RAW.split(',').map(normalizeOriginEntry).filter(Boolean)
  : [];

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
});

const BLOCKED_FILES = new Set([
  'server.js',
  'launch-danger.bat',
  'package.json',
  'package-lock.json',
  'vercel.json',
  'render.yaml',
]);

const rooms = new Map();
const quickMatchQueue = [];

function isOriginAllowed(origin) {
  // Non-browser clients / curl / Render health checks send no Origin header
  if (!origin) return true;
  const clean = String(origin).trim().replace(/\/+$/, '');
  if (!clean || clean === 'null') return true; // file:// local testing
  if (ALLOWED_ORIGINS.length > 0) {
    if (ALLOWED_ORIGINS.includes('*')) return true;
    let cleanOrigin = clean.toLowerCase();
    let cleanHost = '';
    try {
      const parsed = new URL(clean);
      cleanOrigin = parsed.origin.toLowerCase();
      cleanHost = parsed.hostname.toLowerCase();
    } catch (_) {
      return false;
    }
    return ALLOWED_ORIGINS.some((allowed) => {
      if (allowed === cleanOrigin) return true;
      if (allowed.startsWith('*.')) {
        const suffix = allowed.slice(1).toLowerCase();
        return cleanHost.endsWith(suffix);
      }
      return false;
    });
  }
  // Safe default: allow localhost / 127.0.0.1 and *.vercel.app domains
  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return true;
    if (host.endsWith('.vercel.app')) return true;
    return true;
  } catch (_) {
    return false;
  }
}

function getCorsOriginHeader(reqOrigin) {
  if (!reqOrigin) return ALLOWED_ORIGINS.length === 1 ? ALLOWED_ORIGINS[0] : '*';
  if (ALLOWED_ORIGINS.includes('*')) return '*';
  if (isOriginAllowed(reqOrigin)) return reqOrigin;
  return '';
}

function applyCorsHeaders(req, res) {
  const reqOrigin = req.headers && req.headers.origin ? String(req.headers.origin) : '';
  const allowOrigin = getCorsOriginHeader(reqOrigin);
  if (allowOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function normalizeRoomCode(raw) {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

function generateRoomCode() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += CODE_ALPHABET.charAt(Math.floor(Math.random() * CODE_ALPHABET.length));
    }
    if (!rooms.has(code)) return code;
  }
  return `DG${String(Date.now()).slice(-4)}`;
}

function sanitizeName(raw) {
  const cleaned = String(raw || 'XYZ').trim().replace(/[^\w\- ]+/g, '').slice(0, 14);
  return cleaned || 'XYZ';
}

function sanitizeMapId(raw, rawIndex = -1) {
  const id = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  const canonical = MAP_ID_ALIASES[id] || id;
  if (VALID_MAP_IDS.has(canonical)) return canonical;
  const idx = Number(rawIndex);
  if (Number.isInteger(idx) && idx >= 0 && idx < MAP_ORDER.length) return MAP_ORDER[idx];
  return DEFAULT_MAP_ID;
}

function getMapIndex(mapId) {
  const idx = MAP_ORDER.indexOf(sanitizeMapId(mapId));
  return idx >= 0 ? idx : 0;
}

function sanitizeArenaTheme(raw) {
  const theme = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return VALID_ARENA_THEMES.has(theme) ? theme : DEFAULT_ARENA_THEME;
}

function sanitizeRules(raw) {
  const bestOfRaw = raw && Number.isFinite(Number(raw.bestOf)) ? Math.floor(Number(raw.bestOf)) : 5;
  const bestOf = VALID_BEST_OF.has(bestOfRaw) ? bestOfRaw : 5;
  const targetScore = Math.ceil(bestOf / 2);
  return { bestOf, maxRounds: bestOf, targetScore };
}

function clampNum(v, min, max, fallback = 0) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function safeSend(ws, payload, dropIfBusy = false) {
  if (!ws || ws.readyState !== 1) return false;
  if (dropIfBusy && Number.isFinite(ws.bufferedAmount) && ws.bufferedAmount > MAX_WS_BUFFERED_BYTES) {
    return false;
  }
  try {
    ws.send(JSON.stringify(payload));
    return true;
  } catch (_) {
    return false;
  }
}

function removeFromQuickQueue(ws) {
  for (let i = quickMatchQueue.length - 1; i >= 0; i -= 1) {
    const entry = quickMatchQueue[i];
    if (!entry || entry.ws === ws || !entry.ws || entry.ws.readyState !== 1) {
      quickMatchQueue.splice(i, 1);
    }
  }
}

function getReadyCount(room) {
  let count = 0;
  for (const player of room.players.values()) {
    if (player.ready) count += 1;
  }
  return count;
}

function touchRoom(room) {
  if (room) room.lastActivityAt = Date.now();
}

function broadcastRoomState(room, eventType = 'room_state', extraBySlot = null) {
  touchRoom(room);
  const playerCount = room.players.size;
  const readyCount = getReadyCount(room);
  const matchMode = room.matchMode || '1v1';
  const maxPlayers = room.maxPlayers || getMaxPlayersForMode(matchMode);
  const hostSlot = room.hostSlot || (room.players.has('blue') ? 'blue' : (room.players.keys().next().value || 'blue'));
  room.hostSlot = hostSlot;
  const roster = buildRoomRoster(room);
  const hostEntry = room.players.get(hostSlot);
  for (const [slot, entry] of room.players.entries()) {
    let other = null;
    for (const [oSlot, oEntry] of room.players.entries()) {
      if (oSlot !== slot) { other = oEntry; break; }
    }
    const type = (extraBySlot && extraBySlot[slot]) || eventType;
    const allOthersReady = playerCount >= 2 && readyCount >= (entry.ready ? playerCount : playerCount - 1);
    safeSend(entry.ws, {
      type,
      roomCode: room.code,
      roomMode: room.roomMode || 'custom',
      matchMode,
      maxPlayers,
      hostSlot,
      slot,
      slotIndex: getSlotMeta(slot, matchMode).slotIndex,
      players: playerCount,
      readyCount,
      localReady: Boolean(entry.ready),
      remoteReady: Boolean(matchMode === '1v1' ? (other && other.ready) : allOthersReady),
      started: Boolean(room.started),
      mapId: room.mapId,
      mapIndex: getMapIndex(room.mapId),
      arenaTheme: room.arenaTheme || DEFAULT_ARENA_THEME,
      rules: room.rules,
      matchDurationMs: sanitizeMatchDurationMs(room.matchDurationMs),
      roundEndsAt: Number.isFinite(room.roundEndsAt) ? room.roundEndsAt : 0,
      matchEndsAt: Number.isFinite(room.matchEndsAt) ? room.matchEndsAt : (Number.isFinite(room.roundEndsAt) ? room.roundEndsAt : 0),
      hostName: hostEntry ? hostEntry.playerName : '',
      opponentName: other ? other.playerName : '',
      opponentKartId: other ? other.kartId : '',
      serverTime: Date.now(),
      roster,
    });
  }
}

function broadcastAll(room, payload) {
  touchRoom(room);
  for (const entry of room.players.values()) {
    safeSend(entry.ws, payload);
  }
}

function broadcastToOthers(room, senderWs, payload, dropIfBusy = false) {
  touchRoom(room);
  for (const entry of room.players.values()) {
    if (!entry || !entry.ws || entry.ws === senderWs) continue;
    safeSend(entry.ws, payload, dropIfBusy);
  }
}

function leaveCurrentRoom(ws, notifyOpponent = true, reason = 'disconnect') {
  removeFromQuickQueue(ws);
  const code = ws._dangerRoomCode;
  const slot = ws._dangerSlot;
  ws._dangerRoomCode = '';
  ws._dangerSlot = null;
  if (!code || !slot) return;
  const room = rooms.get(code);
  if (!room) return;
  const wasActiveMatch = Boolean(room.started);
  const current = room.players.get(slot);
  const leftName = current ? current.playerName : slot.toUpperCase();
  if (current && current.ws === ws) {
    room.players.delete(slot);
  }
  if (room.players.size === 0) {
    rooms.delete(code);
    return;
  }
  // Migrate hostSlot if Host disconnected so remaining players can keep fighting cleanly
  if (room.hostSlot === slot || !room.players.has(room.hostSlot)) {
    const order = getSlotOrderForMode(room.matchMode || '1v1');
    let nextHost = '';
    for (const s of order) {
      if (room.players.has(s)) { nextHost = s; break; }
    }
    room.hostSlot = nextHost || room.players.keys().next().value;
  }
  touchRoom(room);
  const matchMode = room.matchMode || '1v1';
  const roster = buildRoomRoster(room);

  // During active 2v2 / FFA matches, continue seamlessly if opponents remain; forfeit only if opposing team or all rivals left
  if (wasActiveMatch && matchMode !== '1v1') {
    let shouldForfeit = false;
    let forfeitWinner = null;
    if (matchMode === '2v2') {
      let blueLeft = 0;
      let redLeft = 0;
      for (const s of room.players.keys()) {
        if (s === 'blue' || s === 'cyan') blueLeft += 1;
        else redLeft += 1;
      }
      if (blueLeft === 0 || redLeft === 0) {
        shouldForfeit = true;
        forfeitWinner = blueLeft > 0 ? 'blue' : 'red';
      }
    } else if (matchMode === 'ffa') {
      if (room.players.size <= 1) {
        shouldForfeit = true;
        forfeitWinner = room.players.keys().next().value || 'blue';
      }
    }
    if (!shouldForfeit) {
      if (notifyOpponent) {
        for (const [remainingSlot, entry] of room.players.entries()) {
          safeSend(entry.ws, {
            type: 'player_left',
            leftSlot: slot,
            leftName,
            reason: String(reason || 'disconnect').slice(0, 20),
            roomCode: room.code,
            matchMode,
            maxPlayers: room.maxPlayers || 4,
            hostSlot: room.hostSlot,
            slot: remainingSlot,
            players: room.players.size,
            roster,
          });
        }
      }
      return;
    }
    room.started = false;
    room.roundEndsAt = 0;
    room.matchEndsAt = 0;
    room.roundStartedAt = 0;
    if (notifyOpponent) {
      for (const [remainingSlot, entry] of room.players.entries()) {
        safeSend(entry.ws, {
          type: 'opponent_left',
          forfeitWin: true,
          winner: forfeitWinner,
          leftSlot: slot,
          leftName,
          reason: String(reason || 'disconnect').slice(0, 20),
          roomCode: room.code,
          roomMode: room.roomMode || 'custom',
          matchMode,
          maxPlayers: room.maxPlayers || 4,
          hostSlot: room.hostSlot,
          slot: remainingSlot,
          players: 0,
          readyCount: 0,
          localReady: false,
          remoteReady: false,
          mapId: room.mapId,
          arenaTheme: room.arenaTheme || DEFAULT_ARENA_THEME,
          rules: room.rules,
          roster,
        });
        if (entry && entry.ws) {
          entry.ws._dangerRoomCode = '';
          entry.ws._dangerSlot = null;
        }
      }
    }
    rooms.delete(code);
    return;
  }

  // Standard 1v1 or pre-match lobby leave
  room.started = false;
  room.roundEndsAt = 0;
  room.matchEndsAt = 0;
  room.roundStartedAt = 0;
  for (const entry of room.players.values()) {
    if (wasActiveMatch) entry.ready = false;
  }
  if (!wasActiveMatch && matchMode !== '1v1') {
    if (notifyOpponent) {
      broadcastRoomState(room, 'room_state');
    }
    return;
  }
  if (notifyOpponent) {
    for (const [remainingSlot, entry] of room.players.entries()) {
      safeSend(entry.ws, {
        type: 'opponent_left',
        forfeitWin: wasActiveMatch,
        winner: wasActiveMatch ? remainingSlot : null,
        leftSlot: slot,
        leftName,
        reason: String(reason || 'disconnect').slice(0, 20),
        roomCode: room.code,
        roomMode: room.roomMode || 'custom',
        matchMode,
        maxPlayers: room.maxPlayers || getMaxPlayersForMode(matchMode),
        hostSlot: room.hostSlot,
        slot: remainingSlot,
        players: wasActiveMatch ? 0 : room.players.size,
        readyCount: 0,
        localReady: false,
        remoteReady: false,
        mapId: room.mapId,
        arenaTheme: room.arenaTheme || DEFAULT_ARENA_THEME,
        rules: room.rules,
        roster,
      });
      if (wasActiveMatch && entry && entry.ws) {
        entry.ws._dangerRoomCode = '';
        entry.ws._dangerSlot = null;
      }
    }
  }
  if (wasActiveMatch) {
    rooms.delete(code);
  }
}

function cleanupStaleRooms() {
  const now = Date.now();
  removeFromQuickQueue(null);
  for (const [code, room] of rooms.entries()) {
    for (const [slot, entry] of room.players.entries()) {
      if (!entry || !entry.ws || entry.ws.readyState !== 1) {
        room.players.delete(slot);
      }
    }
    const idle = now - (room.lastActivityAt || room.createdAt || now);
    if (room.players.size === 0 || idle > STALE_ROOM_MS) {
      for (const entry of room.players.values()) {
        if (entry && entry.ws) {
          entry.ws._dangerRoomCode = '';
          entry.ws._dangerSlot = null;
          safeSend(entry.ws, {
            type: 'error',
            roomCode: code,
            message: 'ROOM EXPIRED',
          });
        }
      }
      rooms.delete(code);
    }
  }
}

function sanitizeStateSnapshot(raw, fromSlot = 'blue', isHost = false) {
  if (!raw || typeof raw !== 'object') return null;
  const snapCar = (c) => {
    if (!c || typeof c !== 'object') return null;
    const isNum = (v) => (v !== undefined && v !== null && Number.isFinite(Number(v)));
    const isNormalized = Number(c.n) === 1 && isNum(c.u) && isNum(c.v);
    const rawZ = isNum(c.z) ? c.z : c.y;
    if (!isNormalized && (!isNum(c.x) || !isNum(rawZ))) return null;
    const rawA = isNum(c.a) ? c.a : c.h;
    const rawTr = isNum(c.tr) ? c.tr : c.t;
    const rawVz = isNum(c.vz) ? c.vz : c.vy;
    const outCar = isNormalized
      ? {
          n: 1,
          u: round4(clampNum(c.u, -0.1, 1.1, 0.5)),
          v: round4(clampNum(c.v, -0.1, 1.1, 0.5)),
          a: round2(clampNum(rawA, -Math.PI * 4, Math.PI * 4, 0)),
          tr: round2(clampNum(rawTr, -Math.PI * 4, Math.PI * 4, 0)),
          vu: round4(clampNum(c.vu, -6, 6, 0)),
          vv: round4(clampNum(c.vv, -6, 6, 0)),
          al: c.al !== undefined ? (c.al ? 1 : 0) : (c.alive ? 1 : 0),
        }
      : {
          x: round2(clampNum(c.x, -5000, 10000, 0)),
          z: round2(clampNum(rawZ, -5000, 10000, 0)),
          a: round2(clampNum(rawA, -Math.PI * 4, Math.PI * 4, 0)),
          tr: round2(clampNum(rawTr, -Math.PI * 4, Math.PI * 4, 0)),
          vx: round2(clampNum(c.vx, -3000, 3000, 0)),
          vz: round2(clampNum(rawVz, -3000, 3000, 0)),
          al: c.al !== undefined ? (c.al ? 1 : 0) : (c.alive ? 1 : 0),
        };
    const av = round2(clampNum(c.av, -20, 20, 0));
    const sf = round2(clampNum(c.sf, -1.2, 1.8, 1));
    if (av !== 0) outCar.av = av;
    if (sf !== 1) outCar.sf = sf;
    if (c.rev) outCar.rev = 1;
    if (c.sh) outCar.sh = 1;
    const gh = round2(clampNum(c.gh, 0, 30, 0));
    const st = round2(clampNum(c.st, 0, 15, 0));
    const tb = round2(clampNum(c.tb, 0, 30, 0));
    const bp = round2(clampNum(c.bp, 0, 30, 0));
    if (gh > 0) outCar.gh = gh;
    if (st > 0) outCar.st = st;
    if (tb > 0) outCar.tb = tb;
    if (bp > 0) outCar.bp = bp;
    if (typeof c.rv === 'string' && c.rv) outCar.rv = c.rv.slice(0, 12);
    const bm = Math.max(0, Math.min(9, Math.floor(Number(c.bm) || 0)));
    if (bm > 0) outCar.bm = bm;
    if (typeof c.ts === 'string' && c.ts) outCar.ts = c.ts.slice(0, 16);
    return outCar;
  };
  const ownerCar = snapCar(raw.car || raw[fromSlot]);
  if (!ownerCar) return null;
  const out = { car: ownerCar };
  if (Number(raw.n) === 1 || ownerCar.n === 1) out.n = 1;
  // Only current room Host is authoritative for arena hazard, round clock, scores, events, and pickups
  if (isHost) {
    if (Number.isFinite(Number(raw.ds))) out.ds = round4(clampNum(raw.ds, 0, 2, 0));
    if (Number.isFinite(Number(raw.dangerSize))) out.dangerSize = round2(clampNum(raw.dangerSize, 0, 6000, 0));
    if (Number.isFinite(Number(raw.dangerProgress))) out.dangerProgress = round2(clampNum(raw.dangerProgress, 0, 1, 0));
    if (Number.isFinite(Number(raw.roundTime))) out.roundTime = round2(clampNum(raw.roundTime, 0, 1200, 90));
    if (Number.isFinite(Number(raw.currentRound))) out.currentRound = Math.max(1, Math.min(9, Math.floor(Number(raw.currentRound) || 1)));
    if (Number.isFinite(Number(raw.blueScore))) out.blueScore = Math.max(0, Math.min(99, Math.floor(Number(raw.blueScore) || 0)));
    if (Number.isFinite(Number(raw.redScore))) out.redScore = Math.max(0, Math.min(99, Math.floor(Number(raw.redScore) || 0)));
    if (Number.isFinite(Number(raw.teamBlueScore))) out.teamBlueScore = Math.max(0, Math.min(99, Math.floor(Number(raw.teamBlueScore) || 0)));
    if (Number.isFinite(Number(raw.teamRedScore))) out.teamRedScore = Math.max(0, Math.min(99, Math.floor(Number(raw.teamRedScore) || 0)));
    if (raw.scores && typeof raw.scores === 'object') {
      const cleanScores = {};
      for (const s of VALID_SLOTS) {
        if (raw.scores[s] && typeof raw.scores[s] === 'object') {
          cleanScores[s] = {
            k: Math.max(0, Math.min(99, Math.floor(Number(raw.scores[s].k) || 0))),
            d: Math.max(0, Math.min(99, Math.floor(Number(raw.scores[s].d) || 0))),
          };
        }
      }
      out.scores = cleanScores;
    }
    if (raw.isOvertime) out.isOvertime = 1;
    if (raw.isSuddenDeath) out.isSuddenDeath = 1;
    if (Number.isFinite(Number(raw.roundEndsAt)) && Number(raw.roundEndsAt) > 0) out.roundEndsAt = Math.floor(Number(raw.roundEndsAt));
    if (Number.isFinite(Number(raw.matchEndsAt)) && Number(raw.matchEndsAt) > 0) out.matchEndsAt = Math.floor(Number(raw.matchEndsAt));
    if (raw.activeEvent && typeof raw.activeEvent === 'object' && (raw.activeEvent.type === 'overdrive' || raw.activeEvent.type === 'surge')) {
      out.activeEvent = { type: raw.activeEvent.type, remaining: round2(clampNum(raw.activeEvent.remaining, 0, 30, 0)) };
    } else if (raw.activeEvent === null) {
      out.activeEvent = null;
    }
    if (Array.isArray(raw.powerUps)) {
      out.powerUps = raw.powerUps.slice(0, 16).map((p) => {
        const hasUV = p && p.u !== undefined && p.v !== undefined && Number.isFinite(Number(p.u)) && Number.isFinite(Number(p.v));
        const uid = p && typeof p.uid === 'string' ? p.uid.slice(0, 24) : '';
        if (hasUV) {
          const item = {
            id: typeof p.id === 'string' ? p.id.slice(0, 20) : '',
            k: typeof p.k === 'string' ? p.k.slice(0, 20) : '',
            u: round4(clampNum(p.u, 0, 1, 0.5)),
            v: round4(clampNum(p.v, 0, 1, 0.5)),
          };
          if (uid) item.uid = uid;
          return item;
        }
        const item = {
          id: typeof p.id === 'string' ? p.id.slice(0, 20) : '',
          k: typeof p.k === 'string' ? p.k.slice(0, 20) : '',
          x: round2(clampNum(p.x, -5000, 10000, 0)),
          y: round2(clampNum(p.y, -5000, 10000, 0)),
        };
        if (uid) item.uid = uid;
        return item;
      });
    }
  }
  return out;
}

function resetRoomSeqs(room) {
  if (!room || !room.players) return;
  for (const entry of room.players.values()) {
    if (entry) {
      entry.lastStateSeq = 0;
      entry.lastInputSeq = 0;
    }
  }
}

function handleWsMessage(ws, raw) {
  let msg = null;
  try {
    msg = JSON.parse(String(raw));
  } catch (_) {
    safeSend(ws, { type: 'error', message: 'Invalid JSON' });
    return;
  }
  if (!msg || typeof msg !== 'object') return;
  const type = String(msg.type || '').toLowerCase();

  if (type === 'ping') {
    const ct = Number.isFinite(Number(msg.ct)) ? Math.floor(Number(msg.ct)) : 0;
    const cws = Number.isFinite(Number(msg.cws)) ? Math.floor(Number(msg.cws)) : 0;
    const nowMs = Date.now();
    safeSend(ws, { type: 'pong', ts: nowMs, serverTime: nowMs, ct, cws });
    return;
  }

  if (type === 'quick_match') {
    leaveCurrentRoom(ws, true);
    removeFromQuickQueue(ws);
    const playerName = sanitizeName(msg.playerName);
    const kartId = typeof msg.kartId === 'string' ? msg.kartId.slice(0, 24) : 'default';
    const mapId = sanitizeMapId(msg.mapId, msg.mapIndex);
    const arenaTheme = sanitizeArenaTheme(msg.arenaTheme);
    const matchMode = sanitizeMatchMode(msg.matchMode);
    const maxPlayers = getMaxPlayersForMode(matchMode);
    const rules = sanitizeRules(msg.rules);
    const matchDurationMs = sanitizeMatchDurationMs(msg.matchDurationMs);

    // For 4-player modes (2v2 / ffa), first check if an open non-started quick room has a free slot
    if (maxPlayers > 2) {
      let openRoom = null;
      for (const candidateRoom of rooms.values()) {
        if (
          candidateRoom.roomMode === 'quick' &&
          candidateRoom.matchMode === matchMode &&
          !candidateRoom.started &&
          candidateRoom.players.size > 0 &&
          candidateRoom.players.size < candidateRoom.maxPlayers
        ) {
          openRoom = candidateRoom;
          break;
        }
      }
      if (openRoom) {
        const slot = pickNextSlot(openRoom);
        if (slot) {
          openRoom.players.set(slot, { ws, playerName, kartId, ready: true });
          ws._dangerRoomCode = openRoom.code;
          ws._dangerSlot = slot;
          broadcastRoomState(openRoom, 'room_state', { [slot]: 'joined' });
          if (openRoom.players.size >= openRoom.maxPlayers) {
            openRoom.started = true;
            if (openRoom.pickedPowerUps) openRoom.pickedPowerUps.clear();
            const durMs = getEffectiveDurationMsForRoom(openRoom);
            openRoom.roundEndsAt = Date.now() + DEFAULT_INTRO_BUFFER_MS + durMs;
            openRoom.matchEndsAt = openRoom.roundEndsAt;
            broadcastAll(openRoom, {
              type: 'start',
              roomCode: openRoom.code,
              roomMode: 'quick',
              matchMode: openRoom.matchMode,
              maxPlayers: openRoom.maxPlayers,
              hostSlot: openRoom.hostSlot,
              mapId: openRoom.mapId,
              mapIndex: getMapIndex(openRoom.mapId),
              arenaTheme: openRoom.arenaTheme,
              rules: openRoom.rules,
              matchDurationMs: sanitizeMatchDurationMs(openRoom.matchDurationMs),
              roundEndsAt: openRoom.roundEndsAt,
              matchEndsAt: openRoom.matchEndsAt,
              roundDuration: Math.round(durMs / 1000),
              serverTime: Date.now(),
              roster: buildRoomRoster(openRoom),
            });
          }
          return;
        }
      }
    }

    // Pair immediately with the oldest waiting live socket matching the same matchMode
    let partner = null;
    for (let i = 0; i < quickMatchQueue.length; i += 1) {
      const candidate = quickMatchQueue[i];
      if (
        candidate &&
        candidate.ws &&
        candidate.ws !== ws &&
        candidate.ws.readyState === 1 &&
        (candidate.matchMode || '1v1') === matchMode
      ) {
        partner = quickMatchQueue.splice(i, 1)[0];
        break;
      }
    }

    if (partner) {
      const code = generateRoomCode();
      const now = Date.now();
      const autoStartNow = maxPlayers === 2;
      const roomMatchDurationMs = sanitizeMatchDurationMs(partner.matchDurationMs || matchDurationMs);
      const startDurMs = matchMode === '1v1' ? (DEFAULT_ROUND_DURATION_SEC * 1000) : roomMatchDurationMs;
      const roundEndsAt = autoStartNow ? (now + DEFAULT_INTRO_BUFFER_MS + startDurMs) : 0;
      const room = {
        code,
        roomMode: 'quick',
        matchMode,
        maxPlayers,
        hostSlot: 'blue',
        mapId: partner.mapId || mapId || DEFAULT_MAP_ID,
        arenaTheme: partner.arenaTheme || arenaTheme || DEFAULT_ARENA_THEME,
        rules: partner.rules || rules,
        matchDurationMs: roomMatchDurationMs,
        roundEndsAt,
        matchEndsAt: roundEndsAt,
        started: autoStartNow,
        pickedPowerUps: new Set(),
        createdAt: now,
        lastActivityAt: now,
        players: new Map(),
      };
      const secondSlot = matchMode === 'ffa' ? 'cyan' : 'red';
      room.players.set('blue', {
        ws: partner.ws,
        playerName: partner.playerName,
        kartId: partner.kartId,
        ready: true,
      });
      room.players.set(secondSlot, {
        ws,
        playerName,
        kartId,
        ready: true,
      });
      rooms.set(code, room);
      partner.ws._dangerRoomCode = code;
      partner.ws._dangerSlot = 'blue';
      ws._dangerRoomCode = code;
      ws._dangerSlot = secondSlot;
      broadcastRoomState(room, 'matched');
      if (autoStartNow) {
        broadcastAll(room, {
          type: 'start',
          roomCode: room.code,
          roomMode: 'quick',
          matchMode,
          maxPlayers,
          hostSlot: room.hostSlot,
          mapId: room.mapId,
          mapIndex: getMapIndex(room.mapId),
          arenaTheme: room.arenaTheme,
          rules: room.rules,
          matchDurationMs: room.matchDurationMs,
          roundEndsAt,
          matchEndsAt: roundEndsAt,
          roundDuration: Math.round(startDurMs / 1000),
          serverTime: Date.now(),
          roster: buildRoomRoster(room),
        });
      }
      return;
    }

    quickMatchQueue.push({ ws, playerName, kartId, mapId, arenaTheme, matchMode, matchDurationMs, rules, joinedAt: Date.now() });
    safeSend(ws, {
      type: 'queued',
      roomMode: 'quick',
      matchMode,
      maxPlayers,
      position: quickMatchQueue.length,
      queueSize: quickMatchQueue.length,
      mapId,
      arenaTheme,
      matchDurationMs,
      rules,
    });
    return;
  }

  if (type === 'cancel_match') {
    removeFromQuickQueue(ws);
    safeSend(ws, { type: 'queue_cancelled' });
    return;
  }

  if (type === 'create') {
    leaveCurrentRoom(ws, true);
    const code = normalizeRoomCode(msg.roomCode) || generateRoomCode();
    if (rooms.has(code) && rooms.get(code).players.size > 0) {
      safeSend(ws, { type: 'error', message: 'ROOM EXISTS' });
      return;
    }
    const now = Date.now();
    const matchMode = sanitizeMatchMode(msg.matchMode);
    const maxPlayers = getMaxPlayersForMode(matchMode);
    const matchDurationMs = sanitizeMatchDurationMs(msg.matchDurationMs);
    const room = {
      code,
      roomMode: 'custom',
      matchMode,
      maxPlayers,
      hostSlot: 'blue',
      mapId: sanitizeMapId(msg.mapId, msg.mapIndex),
      arenaTheme: sanitizeArenaTheme(msg.arenaTheme),
      rules: sanitizeRules(msg.rules),
      matchDurationMs,
      roundEndsAt: 0,
      matchEndsAt: 0,
      started: false,
      pickedPowerUps: new Set(),
      createdAt: now,
      lastActivityAt: now,
      players: new Map(),
    };
    room.players.set('blue', {
      ws,
      playerName: sanitizeName(msg.playerName),
      kartId: typeof msg.kartId === 'string' ? msg.kartId.slice(0, 24) : 'default',
      ready: Boolean(msg.autoReady),
    });
    rooms.set(code, room);
    ws._dangerRoomCode = code;
    ws._dangerSlot = 'blue';
    broadcastRoomState(room, 'created');
    return;
  }

  if (type === 'join') {
    leaveCurrentRoom(ws, true);
    const code = normalizeRoomCode(msg.roomCode);
    if (code.length !== 6) {
      safeSend(ws, { type: 'error', message: 'ENTER 6-CHAR CODE' });
      return;
    }
    const room = rooms.get(code);
    if (!room || room.players.size === 0) {
      safeSend(ws, { type: 'error', message: 'ROOM NOT FOUND' });
      return;
    }
    const maxP = room.maxPlayers || getMaxPlayersForMode(room.matchMode || '1v1');
    if (room.started) {
      safeSend(ws, { type: 'error', message: 'MATCH IN PROGRESS' });
      return;
    }
    if (room.players.size >= maxP) {
      safeSend(ws, { type: 'error', message: `ROOM FULL ${maxP}/${maxP}` });
      return;
    }
    const slot = pickNextSlot(room);
    if (!slot) {
      safeSend(ws, { type: 'error', message: `ROOM FULL ${maxP}/${maxP}` });
      return;
    }
    room.started = false;
    room.players.set(slot, {
      ws,
      playerName: sanitizeName(msg.playerName),
      kartId: typeof msg.kartId === 'string' ? msg.kartId.slice(0, 24) : 'default',
      ready: Boolean(msg.autoReady),
    });
    ws._dangerRoomCode = code;
    ws._dangerSlot = slot;
    broadcastRoomState(room, 'room_state', { [slot]: 'joined' });
    return;
  }

  if (type === 'update_room') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot || !room.players.has(slot)) {
      safeSend(ws, { type: 'error', message: 'NOT IN ROOM' });
      return;
    }
    if (slot !== (room.hostSlot || 'blue')) {
      safeSend(ws, { type: 'error', message: 'HOST ONLY' });
      return;
    }
    if (typeof msg.mapId === 'string' || Number.isInteger(msg.mapIndex)) {
      room.mapId = sanitizeMapId(msg.mapId, msg.mapIndex);
    }
    if (typeof msg.arenaTheme === 'string') {
      room.arenaTheme = sanitizeArenaTheme(msg.arenaTheme);
    }
    if (typeof msg.matchMode === 'string' && !room.started) {
      const nextMode = sanitizeMatchMode(msg.matchMode);
      const nextMax = getMaxPlayersForMode(nextMode);
      if (room.players.size <= nextMax) {
        room.matchMode = nextMode;
        room.maxPlayers = nextMax;
      }
    }
    if (msg.rules && typeof msg.rules === 'object') {
      room.rules = sanitizeRules(msg.rules);
    }
    if (msg.matchDurationMs !== undefined && !room.started) {
      room.matchDurationMs = sanitizeMatchDurationMs(msg.matchDurationMs);
    }
    broadcastRoomState(room, 'room_state');
    return;
  }

  if (type === 'ready') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot || !room.players.has(slot)) {
      safeSend(ws, { type: 'error', message: 'NOT IN ROOM' });
      return;
    }
    const isReady = msg.ready !== false;
    room.players.get(slot).ready = isReady;
    if (!isReady) {
      room.started = false;
    }
    broadcastRoomState(room, 'room_state');
    const maxP = room.maxPlayers || getMaxPlayersForMode(room.matchMode || '1v1');
    const shouldAutoStart = room.players.size === maxP && getReadyCount(room) === maxP && !room.started;
    if (shouldAutoStart) {
      room.started = true;
      if (room.pickedPowerUps) room.pickedPowerUps.clear();
      const durMs = getEffectiveDurationMsForRoom(room);
      room.roundEndsAt = Date.now() + DEFAULT_INTRO_BUFFER_MS + durMs;
      room.matchEndsAt = room.roundEndsAt;
      broadcastAll(room, {
        type: 'start',
        roomCode: room.code,
        roomMode: room.roomMode || 'custom',
        matchMode: room.matchMode || '1v1',
        maxPlayers: maxP,
        hostSlot: room.hostSlot || 'blue',
        mapId: room.mapId,
        mapIndex: getMapIndex(room.mapId),
        arenaTheme: room.arenaTheme || DEFAULT_ARENA_THEME,
        rules: room.rules,
        matchDurationMs: sanitizeMatchDurationMs(room.matchDurationMs),
        roundEndsAt: room.roundEndsAt,
        matchEndsAt: room.matchEndsAt,
        roundDuration: Math.round(durMs / 1000),
        serverTime: Date.now(),
        roster: buildRoomRoster(room),
      });
    }
    return;
  }

  if (type === 'start') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot || !room.players.has(slot)) {
      safeSend(ws, { type: 'error', message: 'NOT IN ROOM' });
      return;
    }
    const matchMode = room.matchMode || '1v1';
    const maxP = room.maxPlayers || getMaxPlayersForMode(matchMode);
    if (room.players.size < 2) {
      safeSend(ws, { type: 'error', message: 'NEED AT LEAST 2 PLAYERS' });
      return;
    }
    if (matchMode === '1v1' && getReadyCount(room) < 2) {
      safeSend(ws, { type: 'error', message: 'WAIT FOR 2/2 READY' });
      return;
    }
    if (matchMode !== '1v1' && slot !== (room.hostSlot || 'blue') && getReadyCount(room) < room.players.size) {
      safeSend(ws, { type: 'error', message: 'HOST STARTS MATCH' });
      return;
    }
    room.started = true;
    if (room.pickedPowerUps) room.pickedPowerUps.clear();
    const durMs = getEffectiveDurationMsForRoom(room);
    room.roundEndsAt = Date.now() + DEFAULT_INTRO_BUFFER_MS + durMs;
    room.matchEndsAt = room.roundEndsAt;
    broadcastAll(room, {
      type: 'start',
      roomCode: room.code,
      roomMode: room.roomMode || 'custom',
      matchMode,
      maxPlayers: maxP,
      hostSlot: room.hostSlot || 'blue',
      mapId: room.mapId,
      mapIndex: getMapIndex(room.mapId),
      arenaTheme: room.arenaTheme || DEFAULT_ARENA_THEME,
      rules: room.rules,
      matchDurationMs: sanitizeMatchDurationMs(room.matchDurationMs),
      roundEndsAt: room.roundEndsAt,
      matchEndsAt: room.matchEndsAt,
      roundDuration: Math.round(durMs / 1000),
      serverTime: Date.now(),
      roster: buildRoomRoster(room),
    });
    return;
  }

  if (type === 'input') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot || !VALID_SLOTS.has(slot)) return;
    touchRoom(room);
    const sender = room.players.get(slot);
    const seq = Number.isFinite(Number(msg.seq)) ? Math.floor(Number(msg.seq)) : 0;
    if (sender && seq > 0 && !msg.fireSkill) {
      if (seq <= (sender.lastInputSeq || 0)) return; // drop out-of-order/stale input
      sender.lastInputSeq = seq;
    } else if (sender && seq > (sender.lastInputSeq || 0)) {
      sender.lastInputSeq = seq;
    }
    const clampedSteer = round2(clampNum(msg.steer, -2, 2, 0));
    broadcastToOthers(room, ws, {
      type: 'input',
      slot,
      fromSlot: slot,
      seq,
      steer: clampedSteer,
      reversing: Boolean(msg.reversing),
      fireSkill: Boolean(msg.fireSkill),
      skillSeq: Number.isFinite(Number(msg.skillSeq)) ? Math.floor(Number(msg.skillSeq)) : 0,
    }, !msg.fireSkill);
    return;
  }

  if (type === 'state_sync') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot || !VALID_SLOTS.has(slot)) return;
    touchRoom(room);
    const sender = room.players.get(slot);
    const seq = Number.isFinite(Number(msg.seq)) ? Math.floor(Number(msg.seq)) : 0;
    if (sender && seq > 0) {
      if (seq <= (sender.lastStateSeq || 0)) return; // drop out-of-order/stale state packet
      sender.lastStateSeq = seq;
    }
    const isHost = slot === (room.hostSlot || 'blue');
    const snapshot = sanitizeStateSnapshot(msg.snapshot, slot, isHost);
    if (!snapshot) return;
    const relayPayload = {
      type: 'state_sync',
      slot,
      fromSlot: slot,
      seq,
      t: Number.isFinite(Number(msg.t)) ? Math.floor(Number(msg.t)) : Date.now(),
      snapshot,
    };
    const hr = Math.round(clampNum(msg.hr, 0, 140, 0));
    if (hr > 0) relayPayload.hr = hr;
    broadcastToOthers(room, ws, relayPayload, true); // strictly relay to ALL OTHER players (never echo back)
    return;
  }

  if (type === 'match_event') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot || !VALID_SLOTS.has(slot)) return;
    touchRoom(room);
    const hostSlot = room.hostSlot || 'blue';
    const isHost = slot === hostSlot;
    const eventName = typeof msg.event === 'string' ? msg.event.toLowerCase().slice(0, 24) : '';
    const allowedEvents = new Set([
      'round_over',
      'round_started',
      'next_round',
      'match_end',
      'rematch',
      'sudden_death',
      'powerup_spawn',
      'powerup_pickup',
      'skill_used',
      'skill_fired',
      'projectile_fired',
      'projectile_spawn',
      'projectile_end',
      'hit_confirm',
      'player_elim',
    ]);
    if (!allowedEvents.has(eventName)) return;
    const rawPayload = msg.payload && typeof msg.payload === 'object' ? { ...msg.payload } : {};
    if (eventName === 'powerup_spawn') {
      if (!isHost) return; // Host is single authority for powerup spawns
      const id = typeof rawPayload.id === 'string' ? rawPayload.id.slice(0, 24) : '';
      const pType = typeof rawPayload.type === 'string' ? rawPayload.type.slice(0, 20) : '';
      if (!id || !pType) return;
      const cleanSpawn = {
        id,
        type: pType,
        variant: typeof rawPayload.variant === 'string' ? rawPayload.variant.slice(0, 16) : '',
        n: 1,
        u: round4(clampNum(rawPayload.u, 0, 1, 0.5)),
        v: round4(clampNum(rawPayload.v, 0, 1, 0.5)),
        x: round2(clampNum(rawPayload.x, -5000, 10000, 0)),
        z: round2(clampNum(rawPayload.z, -5000, 10000, 0)),
        createdAt: Number.isFinite(Number(rawPayload.createdAt)) ? Math.floor(Number(rawPayload.createdAt)) : Date.now(),
      };
      broadcastToOthers(room, ws, { type: 'match_event', roomCode: room.code, fromSlot: slot, event: eventName, payload: cleanSpawn }, false);
      return;
    }
    if (eventName === 'powerup_pickup') {
      const id = typeof rawPayload.id === 'string' ? rawPayload.id.slice(0, 24) : '';
      const pType = typeof rawPayload.type === 'string' ? rawPayload.type.slice(0, 20) : '';
      if (!id || !pType) return;
      if (!room.pickedPowerUps) room.pickedPowerUps = new Set();
      if (room.pickedPowerUps.has(id)) return; // atomic server double-pick guard
      room.pickedPowerUps.add(id);
      if (room.pickedPowerUps.size > 200) {
        const first = room.pickedPowerUps.values().next().value;
        if (first !== undefined) room.pickedPowerUps.delete(first);
      }
      const cleanPickup = {
        id,
        by: isHost ? 'host' : 'joiner',
        slot,
        type: pType,
        variant: typeof rawPayload.variant === 'string' ? rawPayload.variant.slice(0, 16) : '',
      };
      broadcastToOthers(room, ws, { type: 'match_event', roomCode: room.code, fromSlot: slot, event: eventName, payload: cleanPickup }, false);
      return;
    }
    if (eventName === 'skill_used' || eventName === 'skill_fired' || eventName === 'projectile_fired' || eventName === 'projectile_spawn') {
      const sType = typeof rawPayload.type === 'string' ? rawPayload.type.slice(0, 20) : '';
      if (!sType) return;
      const nowMs = Date.now();
      const rawCreated = Number(rawPayload.createdAt);
      const createdAt = (Number.isFinite(rawCreated) && Math.abs(nowMs - rawCreated) < 5000) ? Math.floor(rawCreated) : nowMs;
      const cleanSkill = {
        id: typeof rawPayload.id === 'string' ? rawPayload.id.slice(0, 32) : `${sType}_${slot}_${nowMs}`,
        type: sType,
        variant: typeof rawPayload.variant === 'string' ? rawPayload.variant.slice(0, 16) : '',
        owner: slot,
        n: 1,
        u: round4(clampNum(rawPayload.u, 0, 1, 0.5)),
        v: round4(clampNum(rawPayload.v, 0, 1, 0.5)),
        x: round2(clampNum(rawPayload.x, -5000, 10000, 0)),
        z: round2(clampNum(rawPayload.z, -5000, 10000, 0)),
        angle: round2(clampNum(rawPayload.angle, -Math.PI * 4, Math.PI * 4, 0)),
        vx: round2(clampNum(rawPayload.vx, -5000, 5000, 0)),
        vz: round2(clampNum(rawPayload.vz, -5000, 5000, 0)),
        vu: round4(clampNum(rawPayload.vu, -15, 15, 0)),
        vv: round4(clampNum(rawPayload.vv, -15, 15, 0)),
        speed: round2(clampNum(rawPayload.speed, 0, 5000, 0)),
        createdAt,
      };
      if (Array.isArray(rawPayload.ids)) {
        cleanSkill.ids = rawPayload.ids.slice(0, 5).map((item) => String(item || '').slice(0, 32)).filter(Boolean);
      }
      broadcastToOthers(room, ws, { type: 'match_event', roomCode: room.code, fromSlot: slot, event: eventName, payload: cleanSkill }, false);
      return;
    }
    if (eventName === 'projectile_end') {
      const id = typeof rawPayload.id === 'string' ? rawPayload.id.slice(0, 32) : '';
      if (!id) return;
      const cleanEnd = {
        id,
        kind: typeof rawPayload.kind === 'string' ? rawPayload.kind.slice(0, 16) : 'rocket',
        owner: VALID_SLOTS.has(rawPayload.owner) ? rawPayload.owner : slot,
        target: VALID_SLOTS.has(rawPayload.target) ? rawPayload.target : '',
        n: 1,
        u: round4(clampNum(rawPayload.u, 0, 1, 0.5)),
        v: round4(clampNum(rawPayload.v, 0, 1, 0.5)),
        x: round2(clampNum(rawPayload.x, -5000, 10000, 0)),
        z: round2(clampNum(rawPayload.z, -5000, 10000, 0)),
        reason: typeof rawPayload.reason === 'string' ? rawPayload.reason.slice(0, 20) : 'end',
      };
      broadcastToOthers(room, ws, { type: 'match_event', roomCode: room.code, fromSlot: slot, event: eventName, payload: cleanEnd }, false);
      return;
    }
    if (eventName === 'hit_confirm') {
      const kind = typeof rawPayload.kind === 'string' ? rawPayload.kind.toLowerCase().slice(0, 16) : '';
      if (kind !== 'rocket' && kind !== 'bomb' && kind !== 'trail' && kind !== 'danger') return;
      const target = VALID_SLOTS.has(rawPayload.target) ? rawPayload.target : '';
      const owner = VALID_SLOTS.has(rawPayload.owner) ? rawPayload.owner : '';
      // Victim-authoritative validation: only the struck player confirms rocket/bomb/danger hits;
      // for stationary trail crossings, the player whose nose sliced the trail confirms it.
      if (kind === 'trail') {
        if (owner !== slot || !target || target === slot) return;
      } else {
        if (target !== slot) return;
      }
      const cleanHit = {
        id: typeof rawPayload.id === 'string' ? rawPayload.id.slice(0, 32) : '',
        kind,
        owner,
        target,
        variant: typeof rawPayload.variant === 'string' ? rawPayload.variant.slice(0, 16) : '',
        shielded: Boolean(rawPayload.shielded),
        n: 1,
        u: round4(clampNum(rawPayload.u, 0, 1, 0.5)),
        v: round4(clampNum(rawPayload.v, 0, 1, 0.5)),
        x: round2(clampNum(rawPayload.x, -5000, 10000, 0)),
        z: round2(clampNum(rawPayload.z, -5000, 10000, 0)),
        reason: typeof rawPayload.reason === 'string' ? rawPayload.reason.slice(0, 24) : 'hit',
      };
      broadcastToOthers(room, ws, { type: 'match_event', roomCode: room.code, fromSlot: slot, event: eventName, payload: cleanHit }, false);
      return;
    }
    if (eventName === 'player_elim') {
      if (!isHost) return; // Host-authoritative kill/death ledger for 2v2 / FFA
      const victim = VALID_SLOTS.has(rawPayload.victim) ? rawPayload.victim : '';
      const killer = VALID_SLOTS.has(rawPayload.killer) ? rawPayload.killer : '';
      if (!victim) return;
      const cleanScores = {};
      if (rawPayload.scores && typeof rawPayload.scores === 'object') {
        for (const s of VALID_SLOTS) {
          if (rawPayload.scores[s] && typeof rawPayload.scores[s] === 'object') {
            cleanScores[s] = {
              k: Math.max(0, Math.min(99, Math.floor(Number(rawPayload.scores[s].k) || 0))),
              d: Math.max(0, Math.min(99, Math.floor(Number(rawPayload.scores[s].d) || 0))),
            };
          }
        }
      }
      const cleanElim = {
        victim,
        killer,
        cause: typeof rawPayload.cause === 'string' ? rawPayload.cause.slice(0, 24) : 'hit',
        scores: cleanScores,
        teamBlueScore: Math.max(0, Math.min(99, Math.floor(Number(rawPayload.teamBlueScore) || 0))),
        teamRedScore: Math.max(0, Math.min(99, Math.floor(Number(rawPayload.teamRedScore) || 0))),
        impactU: round4(clampNum(rawPayload.impactU, 0, 1, 0.5)),
        impactV: round4(clampNum(rawPayload.impactV, 0, 1, 0.5)),
      };
      broadcastToOthers(room, ws, { type: 'match_event', roomCode: room.code, fromSlot: slot, event: eventName, payload: cleanElim });
      return;
    }
    if (eventName === 'round_started') {
      if (!isHost) return; // host-authoritative round / timed-match clock anchor
      const nowMs = Date.now();
      if (room.roundStartedAt && nowMs - room.roundStartedAt < 1000) return;
      room.roundStartedAt = nowMs;
      if (room.pickedPowerUps) room.pickedPowerUps.clear();
      const isTimedMulti = room.matchMode === '2v2' || room.matchMode === 'ffa';
      const durMs = isTimedMulti
        ? sanitizeMatchDurationMs(rawPayload.matchDurationMs !== undefined ? rawPayload.matchDurationMs : room.matchDurationMs)
        : Math.round(clampNum(rawPayload.roundDuration, 10, 1200, DEFAULT_ROUND_DURATION_SEC) * 1000);
      if (isTimedMulti) {
        room.matchDurationMs = durMs;
      }
      room.roundEndsAt = nowMs + durMs;
      room.matchEndsAt = room.roundEndsAt;
      rawPayload.roundEndsAt = room.roundEndsAt;
      rawPayload.matchEndsAt = room.matchEndsAt;
      rawPayload.matchDurationMs = sanitizeMatchDurationMs(room.matchDurationMs);
      rawPayload.roundDuration = Math.round(durMs / 1000);
      broadcastAll(room, {
        type: 'match_event',
        roomCode: room.code,
        fromSlot: slot,
        event: eventName,
        payload: rawPayload,
      });
      return;
    }
    if (eventName === 'rematch' || eventName === 'next_round' || eventName === 'sudden_death') {
      room.started = true;
      room.roundStartedAt = 0;
      if (room.pickedPowerUps) room.pickedPowerUps.clear();
      const durMs = getEffectiveDurationMsForRoom(room);
      room.roundEndsAt = Date.now() + DEFAULT_INTRO_BUFFER_MS + durMs;
      room.matchEndsAt = room.roundEndsAt;
      rawPayload.roundEndsAt = room.roundEndsAt;
      rawPayload.matchEndsAt = room.matchEndsAt;
      rawPayload.matchDurationMs = sanitizeMatchDurationMs(room.matchDurationMs);
      rawPayload.mapId = room.mapId;
      rawPayload.arenaTheme = room.arenaTheme || DEFAULT_ARENA_THEME;
      rawPayload.matchMode = room.matchMode || '1v1';
      rawPayload.roster = buildRoomRoster(room);
    }
    broadcastToOthers(room, ws, {
      type: 'match_event',
      roomCode: room.code,
      fromSlot: slot,
      event: eventName,
      payload: rawPayload,
    });
    return;
  }

  if (type === 'leave') {
    const reason = typeof msg.reason === 'string' && msg.reason.trim() ? msg.reason.trim().slice(0, 20) : 'quit';
    leaveCurrentRoom(ws, true, reason);
  }
}

function handleHttpRequest(req, res) {
  applyCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqPath = (req.url || '/').split('?')[0];
  if (reqPath === '/health' || reqPath === '/__danger_health') {
    const body = JSON.stringify({
      ok: true,
      service: SERVICE_ID,
      ws: true,
      port: PORT,
      host: HOST,
      rooms: rooms.size,
      queue: quickMatchQueue.length,
      uptime: Math.round(process.uptime()),
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
    return;
  }

  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(reqPath);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const normalizedRel = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const segments = normalizedRel.split(/[\\/]+/);
  if (
    segments.some((seg) => seg === '..' || seg.startsWith('.')) ||
    segments[0] === 'node_modules' ||
    BLOCKED_FILES.has(normalizedRel.toLowerCase())
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const filePath = path.resolve(ROOT_DIR, normalizedRel);
  if (!filePath.startsWith(ROOT_DIR + path.sep) && filePath !== ROOT_DIR) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': contentType };
    if (ext === '.html' || ext === '.js' || ext === '.css') {
      headers['Cache-Control'] = 'no-store';
    }
    if (req.method === 'HEAD') {
      headers['Content-Length'] = String(stats.size);
      res.writeHead(200, headers);
      res.end();
      return;
    }
    res.writeHead(200, headers);
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Read Error');
    });
    stream.pipe(res);
  });
}

const server = http.createServer(handleHttpRequest);
const wss = new WebSocketServer({
  server,
  maxPayload: MAX_PAYLOAD_BYTES,
  verifyClient: (info, done) => {
    const origin = info && info.origin ? String(info.origin) : '';
    if (isOriginAllowed(origin)) {
      done(true);
      return;
    }
    console.warn(`[DANGER Server] Rejected WS origin "${origin}" (ALLOWED_ORIGIN="${ALLOWED_ORIGINS.join(',')}")`);
    done(false, 403, 'Origin not allowed');
  },
});

wss.on('error', (err) => {
  console.error('[DANGER Server] WebSocket error:', err && err.message ? err.message : err);
});

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws._dangerRoomCode = '';
  ws._dangerSlot = null;

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (data) => {
    handleWsMessage(ws, data);
  });

  ws.on('close', () => {
    leaveCurrentRoom(ws, true);
  });

  ws.on('error', () => {
    leaveCurrentRoom(ws, true);
  });
});

const heartbeatTimer = setInterval(() => {
  for (const client of wss.clients) {
    if (client.isAlive === false) {
      leaveCurrentRoom(client, true);
      client.terminate();
      continue;
    }
    client.isAlive = false;
    try {
      client.ping();
    } catch (_) {}
  }
}, HEARTBEAT_INTERVAL_MS);
if (typeof heartbeatTimer.unref === 'function') {
  heartbeatTimer.unref();
}

const cleanupTimer = setInterval(cleanupStaleRooms, CLEANUP_INTERVAL_MS);
if (typeof cleanupTimer.unref === 'function') {
  cleanupTimer.unref();
}

function gracefulShutdown() {
  clearInterval(heartbeatTimer);
  clearInterval(cleanupTimer);
  try { wss.close(); } catch (_) {}
  try { server.close(() => process.exit(0)); } catch (_) { process.exit(0); }
  setTimeout(() => process.exit(0), 2500).unref();
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

server.on('error', (err) => {
  clearInterval(heartbeatTimer);
  clearInterval(cleanupTimer);
  if (err && err.code === 'EADDRINUSE') {
    console.error(`[DANGER Server] Port ${PORT} is already in use. Stop the existing process or set PORT=<free port>.`);
    process.exit(2);
  }
  console.error('[DANGER Server] Failed to start:', err);
  process.exit(1);
});

server.on('close', () => {
  clearInterval(heartbeatTimer);
  clearInterval(cleanupTimer);
});

server.listen(PORT, HOST, () => {
  console.log('========================================================');
  console.log(`  DANGER Unified Server listening on ${HOST}:${PORT}`);
  console.log(`  HTTP Preview : http://127.0.0.1:${PORT}`);
  console.log(`  Health Check : http://127.0.0.1:${PORT}/health`);
  console.log(`  WebSocket 1v1: ws://localhost:${PORT}`);
  console.log(`  Allowed Orig : ${ALLOWED_ORIGINS.length > 0 ? ALLOWED_ORIGINS.join(', ') : '(default: localhost & *.vercel.app)'}`);
  console.log('========================================================');
});
