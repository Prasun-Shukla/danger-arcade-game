'use strict';

/*
 * DANGER - Unified Local Preview (HTTP) + 1v1 WebSocket Relay Server
 * ------------------------------------------------------------------
 * MAINTENANCE REMINDER:
 *   Whenever you change default ports, environment variables (PORT, HOST),
 *   required npm packages, or server entry filenames, update launch-danger.bat
 *   and README.md in the same commit so the one-click launcher stays in sync.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

let WebSocketServer;
try {
  ({ WebSocketServer } = require('ws'));
} catch (err) {
  console.error('[DANGER Server] Missing dependency "ws". Run: npm install --no-save ws');
  process.exit(1);
}

const ROOT_DIR = __dirname;
const PORT = Number.parseInt(process.env.PORT || '8080', 10) || 8080;
const HOST = process.env.HOST ? String(process.env.HOST).trim() : '0.0.0.0';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SERVICE_ID = 'danger-unified-server';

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

const rooms = new Map();

function normalizeRoomCode(raw) {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

function generateRoomCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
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

function safeSend(ws, payload) {
  if (!ws || ws.readyState !== 1) return false;
  try {
    ws.send(JSON.stringify(payload));
    return true;
  } catch (_) {
    return false;
  }
}

function getReadyCount(room) {
  let count = 0;
  for (const player of room.players.values()) {
    if (player.ready) count += 1;
  }
  return count;
}

function broadcastRoomState(room, eventType = 'room_state', extraBySlot = null) {
  const playerCount = room.players.size;
  const readyCount = getReadyCount(room);
  for (const [slot, entry] of room.players.entries()) {
    const otherSlot = slot === 'blue' ? 'red' : 'blue';
    const other = room.players.get(otherSlot) || null;
    const type = (extraBySlot && extraBySlot[slot]) || eventType;
    safeSend(entry.ws, {
      type,
      roomCode: room.code,
      slot,
      players: playerCount,
      readyCount,
      localReady: Boolean(entry.ready),
      remoteReady: Boolean(other && other.ready),
      started: Boolean(room.started),
      mapId: room.mapId,
      opponentName: other ? other.playerName : '',
      opponentKartId: other ? other.kartId : '',
    });
  }
}

function broadcastAll(room, payload) {
  for (const entry of room.players.values()) {
    safeSend(entry.ws, payload);
  }
}

function leaveCurrentRoom(ws, notifyOpponent = true) {
  const code = ws._dangerRoomCode;
  const slot = ws._dangerSlot;
  ws._dangerRoomCode = '';
  ws._dangerSlot = null;
  if (!code || !slot) return;
  const room = rooms.get(code);
  if (!room) return;
  const current = room.players.get(slot);
  if (current && current.ws === ws) {
    room.players.delete(slot);
  }
  room.started = false;
  for (const entry of room.players.values()) {
    entry.ready = false;
  }
  if (room.players.size === 0) {
    rooms.delete(code);
    return;
  }
  if (notifyOpponent) {
    for (const [remainingSlot, entry] of room.players.entries()) {
      safeSend(entry.ws, {
        type: 'opponent_left',
        roomCode: room.code,
        slot: remainingSlot,
        players: room.players.size,
        readyCount: 0,
        localReady: false,
        remoteReady: false,
      });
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

  if (type === 'create') {
    leaveCurrentRoom(ws, true);
    const code = normalizeRoomCode(msg.roomCode) || generateRoomCode();
    if (rooms.has(code) && rooms.get(code).players.size > 0) {
      safeSend(ws, { type: 'error', message: 'ROOM EXISTS' });
      return;
    }
    const room = {
      code,
      mapId: typeof msg.mapId === 'string' && msg.mapId.trim() ? msg.mapId.trim() : 'neon_grid',
      started: false,
      players: new Map(),
    };
    room.players.set('blue', {
      ws,
      playerName: sanitizeName(msg.playerName),
      kartId: typeof msg.kartId === 'string' ? msg.kartId.slice(0, 24) : 'default',
      ready: false,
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
    if (room.players.size >= 2) {
      safeSend(ws, { type: 'error', message: 'ROOM FULL 2/2' });
      return;
    }
    const slot = room.players.has('blue') ? 'red' : 'blue';
    room.started = false;
    for (const entry of room.players.values()) {
      entry.ready = false;
    }
    room.players.set(slot, {
      ws,
      playerName: sanitizeName(msg.playerName),
      kartId: typeof msg.kartId === 'string' ? msg.kartId.slice(0, 24) : 'default',
      ready: false,
    });
    ws._dangerRoomCode = code;
    ws._dangerSlot = slot;
    broadcastRoomState(room, 'room_state', { [slot]: 'joined' });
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
    if (room.players.size === 2 && getReadyCount(room) === 2 && !room.started) {
      room.started = true;
      broadcastAll(room, {
        type: 'start',
        roomCode: room.code,
        mapId: room.mapId,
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
    if (room.players.size < 2 || getReadyCount(room) < 2) {
      safeSend(ws, { type: 'error', message: 'WAIT FOR 2/2 READY' });
      return;
    }
    room.started = true;
    broadcastAll(room, {
      type: 'start',
      roomCode: room.code,
      mapId: room.mapId,
    });
    return;
  }

  if (type === 'input') {
    const code = ws._dangerRoomCode || normalizeRoomCode(msg.roomCode);
    const slot = ws._dangerSlot;
    const room = code ? rooms.get(code) : null;
    if (!room || !slot) return;
    const steer = Number(msg.steer);
    const clampedSteer = Number.isFinite(steer) ? Math.max(-2, Math.min(2, steer)) : 0;
    const otherSlot = slot === 'blue' ? 'red' : 'blue';
    const other = room.players.get(otherSlot);
    if (!other) return;
    safeSend(other.ws, {
      type: 'input',
      roomCode: room.code,
      fromSlot: slot,
      steer: clampedSteer,
      fireSkill: Boolean(msg.fireSkill),
      skillSeq: Number.isFinite(Number(msg.skillSeq)) ? Math.floor(Number(msg.skillSeq)) : 0,
    });
    return;
  }

  if (type === 'leave') {
    leaveCurrentRoom(ws, true);
  }
}

function handleHttpRequest(req, res) {
  const reqPath = (req.url || '/').split('?')[0];
  if (reqPath === '/health' || reqPath === '/__danger_health') {
    const body = JSON.stringify({
      ok: true,
      service: SERVICE_ID,
      ws: true,
      port: PORT,
      host: HOST,
      rooms: rooms.size,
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
    normalizedRel === 'server.js' ||
    normalizedRel === 'launch-danger.bat'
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
const wss = new WebSocketServer({ server });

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
}, 30000);
if (typeof heartbeatTimer.unref === 'function') {
  heartbeatTimer.unref();
}

server.on('error', (err) => {
  clearInterval(heartbeatTimer);
  if (err && err.code === 'EADDRINUSE') {
    console.error(`[DANGER Server] Port ${PORT} is already in use. Stop the existing process or set PORT=<free port>.`);
    process.exit(2);
  }
  console.error('[DANGER Server] Failed to start:', err);
  process.exit(1);
});

server.on('close', () => {
  clearInterval(heartbeatTimer);
});

server.listen(PORT, HOST, () => {
  console.log('========================================================');
  console.log(`  DANGER Unified Server listening on ${HOST}:${PORT}`);
  console.log(`  HTTP Preview : http://127.0.0.1:${PORT}`);
  console.log(`  Health Check : http://127.0.0.1:${PORT}/health`);
  console.log(`  WebSocket 1v1: ws://localhost:${PORT}`);
  console.log('========================================================');
});
