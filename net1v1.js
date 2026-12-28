(() => {
  'use strict';

  // =========================================================================
  // PRODUCTION BACKEND URL (Render WebSocket / HTTP service)
  // Replace the placeholder below with your deployed Render service URL.
  // Example: 'https://danger-ws-server.onrender.com'
  // On localhost / 127.0.0.1, the client automatically uses the local server.
  // =========================================================================
  const PROD_BACKEND_URL = 'https://danger-arcade-ws.onrender.com';
  const LOCAL_FALLBACK_WS_URL = 'ws://localhost:3000';
  const DEFAULT_MAP_ID = 'emerald_turf';
  const DEFAULT_ARENA_THEME = 'day_turf';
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
  function normalizeMapId(rawId, rawIndex = -1) {
    if (typeof rawId === 'string') {
      const key = rawId.trim().toLowerCase();
      const canonical = MAP_ID_ALIASES[key] || key;
      if (MAP_ORDER.includes(canonical)) return canonical;
    }
    const idx = Number(rawIndex);
    if (Number.isInteger(idx) && idx >= 0 && idx < MAP_ORDER.length) {
      return MAP_ORDER[idx];
    }
    return DEFAULT_MAP_ID;
  }
  function getMapIndex(mapId) {
    const idx = MAP_ORDER.indexOf(normalizeMapId(mapId));
    return idx >= 0 ? idx : 0;
  }
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const INPUT_SEND_INTERVAL_MS = 50; // 20 Hz input relay cap (movement is owner-authoritative)
  const INPUT_KEEPALIVE_MS = 250; // 4 Hz idle keepalive
  const STATE_SYNC_INTERVAL_MS = 33; // 30 Hz active state cadence while driving
  const STATE_FORCE_MIN_INTERVAL_MS = 12; // allow immediate turn/collision/skill flush without same-frame dupes
  const STATE_KEEPALIVE_MS = 200; // 5 Hz keepalive when completely idle
  const PING_INTERVAL_MS = 2000; // 0.5 Hz RTT probe during active Online 1v1
  const MAX_CLIENT_BUFFERED_BYTES = 16384; // drop stale intermediate frames instead of queueing
  const CONNECT_RETRY_DELAYS_MS = [2500, 4500, 7000]; // Render free-tier cold-start retries

  const VALID_MATCH_MODES = new Set(['1v1', '2v2', 'ffa']);
  const VALID_SLOTS = new Set(['blue', 'cyan', 'red', 'orange']);
  const DEFAULT_MULTI_MATCH_DURATION_MS = 300000; // 5 min default for FFA & 2v2
  const VALID_MATCH_DURATIONS_MS = new Set([180000, 300000, 600000, 1200000]); // 3, 5, 10, 20 min

  function sanitizeMatchMode(raw) {
    const m = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    return VALID_MATCH_MODES.has(m) ? m : '1v1';
  }

  function sanitizeMatchDurationMs(raw) {
    const n = Math.floor(Number(raw));
    return VALID_MATCH_DURATIONS_MS.has(n) ? n : DEFAULT_MULTI_MATCH_DURATION_MS;
  }

  function getSlotTeam(slot) {
    return (slot === 'blue' || slot === 'cyan') ? 'blue' : 'red';
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function toHttpHealthUrl(wsUrl) {
    const clean = String(wsUrl || '').trim().replace(/\/+$/, '');
    if (clean.startsWith('wss://')) return `https://${clean.slice(6)}/health`;
    if (clean.startsWith('ws://')) return `http://${clean.slice(5)}/health`;
    if (clean.startsWith('https://') || clean.startsWith('http://')) return `${clean}/health`;
    return '';
  }

  function normalizeRoomCode(raw) {
    if (typeof raw !== 'string') return '';
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  function generateRoomCode() {
    let out = '';
    for (let i = 0; i < 6; i += 1) {
      out += CODE_ALPHABET.charAt(Math.floor(Math.random() * CODE_ALPHABET.length));
    }
    return out;
  }

  function toWsUrl(rawUrl, forceSecure = false) {
    const clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return '';
    if (clean.startsWith('wss://')) return clean;
    if (clean.startsWith('ws://')) {
      return forceSecure ? `wss://${clean.slice(5)}` : clean;
    }
    if (clean.startsWith('https://')) {
      return `wss://${clean.slice(8)}`;
    }
    if (clean.startsWith('http://')) {
      return `${forceSecure ? 'wss' : 'ws'}://${clean.slice(7)}`;
    }
    return `${forceSecure ? 'wss' : 'ws'}://${clean}`;
  }

  function isLocalHostname(hostname) {
    const h = String(hostname || '').toLowerCase();
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
  }

  function resolveWsUrl(explicitUrl, element) {
    const isHttps = typeof window !== 'undefined' && window.location && window.location.protocol === 'https:';
    if (typeof explicitUrl === 'string' && explicitUrl.trim()) {
      return toWsUrl(explicitUrl, isHttps);
    }
    if (typeof window !== 'undefined' && typeof window.DANGER_WS_URL === 'string' && window.DANGER_WS_URL.trim()) {
      return toWsUrl(window.DANGER_WS_URL, isHttps);
    }
    if (element && element.dataset && typeof element.dataset.wsUrl === 'string' && element.dataset.wsUrl.trim()) {
      return toWsUrl(element.dataset.wsUrl, isHttps);
    }
    if (typeof document !== 'undefined') {
      const lobby = document.getElementById('start-overlay');
      if (lobby && lobby.dataset && typeof lobby.dataset.wsUrl === 'string' && lobby.dataset.wsUrl.trim()) {
        return toWsUrl(lobby.dataset.wsUrl, isHttps);
      }
      if (document.body && document.body.dataset && typeof document.body.dataset.wsUrl === 'string' && document.body.dataset.wsUrl.trim()) {
        return toWsUrl(document.body.dataset.wsUrl, isHttps);
      }
    }
    if (typeof window !== 'undefined' && window.location) {
      const { hostname, port, protocol } = window.location;
      if (isLocalHostname(hostname)) {
        const localPort = port || (protocol === 'https:' ? '443' : '3000');
        return `${protocol === 'https:' ? 'wss' : 'ws'}://${hostname}:${localPort}`;
      }
      if (!isHttps && protocol === 'file:') {
        return LOCAL_FALLBACK_WS_URL;
      }
    }
    return toWsUrl(PROD_BACKEND_URL, true);
  }

  class DangerNet1v1 {
    constructor(options = {}) {
      this.explicitUrl = options.wsUrl || '';
      this.element = options.element || null;
      this.onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;
      this.onMatchStart = typeof options.onMatchStart === 'function' ? options.onMatchStart : null;
      this.onStateSync = typeof options.onStateSync === 'function' ? options.onStateSync : null;
      this.onMatchEvent = typeof options.onMatchEvent === 'function' ? options.onMatchEvent : null;
      this.onOpponentLeft = typeof options.onOpponentLeft === 'function' ? options.onOpponentLeft : null;
      this.onPlayerLeft = typeof options.onPlayerLeft === 'function' ? options.onPlayerLeft : null;
      this.ws = null;
      this.status = 'idle'; // idle | connecting | queueing | waiting | ready | playing | offline | error
      this.roomMode = 'custom'; // 'quick' | 'custom'
      this.matchMode = '1v1'; // '1v1' | '2v2' | 'ffa'
      this.maxPlayers = 2;
      this.hostSlot = 'blue';
      this.roster = [];
      this.roomCode = '';
      this.mapId = DEFAULT_MAP_ID;
      this.arenaTheme = DEFAULT_ARENA_THEME;
      this.rules = { bestOf: 5, maxRounds: 5, targetScore: 3 };
      this.matchDurationMs = DEFAULT_MULTI_MATCH_DURATION_MS;
      this.roundEndsAt = 0;
      this.matchEndsAt = 0;
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.opponentName = '';
      this.opponentKartId = '';
      this.message = '';
      this.pendingAction = null;
      this.remoteSteer = 0;
      this.remoteReversing = false;
      this.remoteSteers = {};
      this.remoteRevs = {};
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.localSkillSeq = 0;
      this.localInputSeq = 0;
      this.lastRemoteInputSeq = 0;
      this.lastRemoteInputSeqBySlot = {};
      this.localStateSeq = 0;
      this.lastRemoteStateSeq = 0;
      this.lastRemoteStateSeqBySlot = {};
      this.lastSentSteer = 0;
      this.lastSentReversing = false;
      this.lastSentAt = 0;
      this.lastStateSyncAt = 0;
      this._lastStateSentTs = 0;
      this.lastStateSig = '';
      this.intentionallyClosing = false;
      this.retryTimer = null;
      this.retryCount = 0;
      this.lastAttemptAction = null;
      this.hasLoggedWsUrl = false;
      this._lastStartedKey = '';
      this._lastRoundStartedTs = 0;
      this.rttMs = null;
      this.serverClockOffsetMs = 0;
      this._clockSynced = false;
      this.pingTimer = null;
      this._diagTx = 0;
      this._diagRx = 0;
      this._diagDroppedWindow = 0;
      this._diagDroppedTotal = 0;
    }

    sendPing() {
      if (!this.isConnected()) return false;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      return this.safeSend({ type: 'ping', ct: Math.round(now), cws: Date.now() });
    }

    getServerNow() {
      return Math.round(Date.now() + (Number.isFinite(this.serverClockOffsetMs) ? this.serverClockOffsetMs : 0));
    }

    applyServerTimeSample(serverTime, rttSampleMs = 0, clientWallSendMs = 0) {
      const st = Number(serverTime);
      if (!Number.isFinite(st) || st <= 0) return;
      const halfRtt = Number.isFinite(rttSampleMs) ? Math.max(0, Math.min(400, rttSampleMs * 0.5)) : 0;
      const refWall = (Number.isFinite(clientWallSendMs) && clientWallSendMs > 0)
        ? (clientWallSendMs + halfRtt)
        : Date.now();
      const offsetSample = Math.round(st - refWall);
      if (!this._clockSynced || Math.abs(offsetSample - this.serverClockOffsetMs) > 500) {
        this.serverClockOffsetMs = offsetSample;
        this._clockSynced = true;
      } else {
        this.serverClockOffsetMs = Math.round(this.serverClockOffsetMs * 0.75 + offsetSample * 0.25);
      }
    }

    startPingLoop() {
      this.stopPingLoop();
      this.sendPing();
      this.pingTimer = setInterval(() => {
        if (!this.isConnected() || this.status !== 'playing') {
          this.stopPingLoop();
          return;
        }
        this.sendPing();
      }, PING_INTERVAL_MS);
    }

    stopPingLoop() {
      if (this.pingTimer) {
        clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
    }

    resetDiagnostics() {
      this._diagTx = 0;
      this._diagRx = 0;
      this._diagDroppedWindow = 0;
      this._diagDroppedTotal = 0;
    }

    consumeDiagnostics(windowSec = 2) {
      const sec = Math.max(0.25, Number(windowSec) || 2);
      const out = {
        txPerSec: Math.round((this._diagTx / sec) * 10) / 10,
        rxPerSec: Math.round((this._diagRx / sec) * 10) / 10,
        rttMs: Number.isFinite(this.rttMs) ? this.rttMs : null,
        droppedWindow: this._diagDroppedWindow,
        droppedTotal: this._diagDroppedTotal,
      };
      this._diagTx = 0;
      this._diagRx = 0;
      this._diagDroppedWindow = 0;
      return out;
    }

    clearRetryTimer() {
      if (this.retryTimer) {
        clearTimeout(this.retryTimer);
        this.retryTimer = null;
      }
    }

    wakeServerPing(wsUrl) {
      if (typeof fetch !== 'function' || !wsUrl || !wsUrl.startsWith('wss://')) return;
      const healthUrl = toHttpHealthUrl(wsUrl);
      if (!healthUrl) return;
      try {
        fetch(healthUrl, { method: 'GET', mode: 'cors', cache: 'no-store' }).catch(() => {});
      } catch (_) {}
    }

    getWsUrl() {
      return resolveWsUrl(this.explicitUrl, this.element);
    }

    isPlaceholderUrl() {
      const url = this.getWsUrl();
      return /YOUR-RENDER-SERVICE/i.test(url);
    }

    isConnected() {
      return Boolean(this.ws && this.ws.readyState === 1);
    }

    isHost() {
      return Boolean(this.slot && this.slot === (this.hostSlot || 'blue'));
    }

    isReadyToStart() {
      if (this.status === 'playing') return true;
      if (this.players < 2) return false;
      if (this.matchMode !== '1v1') {
        return this.isHost() || this.readyCount >= this.players;
      }
      return this.readyCount >= 2 || (this.localReady && this.remoteReady);
    }

    getStatusText() {
      const cap = this.maxPlayers || (this.matchMode === '1v1' ? 2 : 4);
      const modeTag = this.matchMode === '2v2' ? '2V2' : this.matchMode === 'ffa' ? 'FFA' : '1V1';
      if (this.status === 'connecting') {
        return this.message ? this.message.toUpperCase().slice(0, 28) : 'CONNECTING...';
      }
      if (this.status === 'queueing') return `FINDING ${modeTag}...`;
      if (this.status === 'offline') {
        if (this.isPlaceholderUrl()) return 'SET PROD_BACKEND_URL';
        return this.message ? this.message.toUpperCase().slice(0, 26) : 'SERVER OFFLINE';
      }
      if (this.status === 'error') return this.message ? this.message.toUpperCase().slice(0, 28) : 'ROOM ERROR';
      if (this.players >= 2 && (this.readyCount >= this.players || this.status === 'playing')) {
        return this.roomMode === 'quick' ? `MATCHED · ${this.players}/${cap}` : `READY ${this.players}/${cap}`;
      }
      if (this.players >= 2) {
        const slotText = this.slot ? `${this.slot.toUpperCase()}` : 'CONNECTED';
        return this.matchMode !== '1v1'
          ? `${modeTag} · ${this.players}/${cap} (${slotText})`
          : (this.localReady ? `SLOT: ${slotText} · WAIT P2` : `SLOT: ${slotText} · 2/2`);
      }
      if (this.status === 'waiting') {
        const codeTag = this.roomCode ? ` ${this.roomCode}` : '';
        return `WAITING${codeTag} · 1/${cap}`;
      }
      return `OFFLINE · 0/${cap}`;
    }

    getState() {
      return {
        status: this.status,
        roomMode: this.roomMode,
        matchMode: this.matchMode,
        maxPlayers: this.maxPlayers,
        hostSlot: this.hostSlot,
        isHost: this.isHost(),
        roster: this.roster.slice(),
        wsUrl: this.getWsUrl(),
        isPlaceholder: this.isPlaceholderUrl(),
        roomCode: this.roomCode,
        mapId: this.mapId,
        arenaTheme: this.arenaTheme,
        rules: this.rules,
        matchDurationMs: this.matchDurationMs,
        roundEndsAt: this.roundEndsAt,
        matchEndsAt: this.matchEndsAt || this.roundEndsAt,
        slot: this.slot,
        players: this.players,
        readyCount: this.readyCount,
        localReady: this.localReady,
        remoteReady: this.remoteReady,
        opponentName: this.opponentName,
        opponentKartId: this.opponentKartId,
        connected: this.isConnected(),
        readyToStart: this.isReadyToStart(),
        statusText: this.getStatusText(),
        message: this.message,
      };
    }

    emitState() {
      if (this.onStateChange) {
        try {
          this.onStateChange(this.getState());
        } catch (_) {}
      }
    }

    safeSend(payload, dropIfBusy = false) {
      if (!this.isConnected()) return false;
      if (dropIfBusy && Number.isFinite(this.ws.bufferedAmount) && this.ws.bufferedAmount > MAX_CLIENT_BUFFERED_BYTES) {
        return false; // drop stale intermediate frame when socket buffer is congested
      }
      try {
        this.ws.send(JSON.stringify(payload));
        return true;
      } catch (_) {
        return false;
      }
    }

    connectAndRun(action, isRetry = false) {
      if (!isRetry) {
        this.clearRetryTimer();
        this.retryCount = 0;
      }
      this.lastAttemptAction = action;
      this.pendingAction = action;
      const wsUrl = this.getWsUrl();
      if (!this.hasLoggedWsUrl && typeof console !== 'undefined' && console.info) {
        this.hasLoggedWsUrl = true;
        console.info('[DANGER Net1v1] WebSocket endpoint:', wsUrl);
      }
      if (/YOUR-RENDER-SERVICE/i.test(wsUrl)) {
        this.clearRetryTimer();
        this.pendingAction = null;
        this.status = 'offline';
        this.message = 'Set PROD_BACKEND_URL in net1v1.js';
        this.emitState();
        return false;
      }
      if (this.isConnected()) {
        this.clearRetryTimer();
        this.retryCount = 0;
        const pending = this.pendingAction;
        this.pendingAction = null;
        if (pending) this.safeSend(pending);
        return true;
      }
      this.closeSocketOnly(true);
      if (typeof WebSocket !== 'function') {
        this.status = 'offline';
        this.message = 'WebSocket unavailable';
        this.emitState();
        return false;
      }
      const isSecureRemote = wsUrl.startsWith('wss://');
      if (isSecureRemote) {
        this.wakeServerPing(wsUrl);
      }
      this.status = 'connecting';
      this.message = isRetry
        ? `WAKING SERVER... (${this.retryCount}/${CONNECT_RETRY_DELAYS_MS.length})`
        : (isSecureRemote ? 'WAKING SERVER...' : 'CONNECTING...');
      this.emitState();

      const scheduleRetryOrFail = (failMessage) => {
        if (isSecureRemote && this.lastAttemptAction && this.retryCount < CONNECT_RETRY_DELAYS_MS.length) {
          const delayMs = CONNECT_RETRY_DELAYS_MS[this.retryCount];
          this.retryCount += 1;
          this.status = 'connecting';
          this.message = `WAKING SERVER... (${this.retryCount}/${CONNECT_RETRY_DELAYS_MS.length})`;
          this.emitState();
          this.clearRetryTimer();
          this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            if (!this.lastAttemptAction || this.isConnected()) return;
            this.connectAndRun(this.lastAttemptAction, true);
          }, delayMs);
          return;
        }
        this.clearRetryTimer();
        this.players = 0;
        this.readyCount = 0;
        this.slot = null;
        this.localReady = false;
        this.remoteReady = false;
        this.remoteReversing = false;
        this.status = 'offline';
        this.message = failMessage || 'Server unreachable';
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('[DANGER Net1v1] Connection failed for', wsUrl, '(' + this.message + ')');
        }
        this.emitState();
      };

      try {
        const socket = new WebSocket(wsUrl);
        let opened = false;
        let retryScheduled = false;
        this.ws = socket;
        this.intentionallyClosing = false;
        socket.addEventListener('open', () => {
          if (this.ws !== socket) return;
          opened = true;
          this.clearRetryTimer();
          this.retryCount = 0;
          const pending = this.pendingAction;
          this.pendingAction = null;
          if (pending) {
            this.safeSend(pending);
          }
        });
        socket.addEventListener('message', (ev) => {
          if (this.ws !== socket) return;
          this.handleMessage(ev && ev.data);
        });
        socket.addEventListener('error', () => {
          if (this.ws !== socket) return;
          if (!opened) {
            retryScheduled = true;
            scheduleRetryOrFail('Server unreachable');
            return;
          }
          scheduleRetryOrFail('Server unreachable');
        });
        socket.addEventListener('close', () => {
          if (this.ws !== socket) return;
          this.ws = null;
          this.pendingAction = null;
          this.remoteSteer = 0;
          this.remoteReversing = false;
          this.remoteSkillPending = false;
          if (this.intentionallyClosing) {
            this.intentionallyClosing = false;
            return;
          }
          if (retryScheduled) return;
          if (!opened) {
            scheduleRetryOrFail('Server unreachable');
            return;
          }
          if (this.status !== 'offline' && this.status !== 'error') {
            this.players = 0;
            this.readyCount = 0;
            this.slot = null;
            this.localReady = false;
            this.remoteReady = false;
            this.status = 'offline';
            this.message = 'Disconnected';
            this.emitState();
          }
        });
        return true;
      } catch (_) {
        this.ws = null;
        this.pendingAction = null;
        scheduleRetryOrFail('Server unreachable');
        return false;
      }
    }

    quickMatch(meta = {}) {
      this.roomMode = 'quick';
      this.matchMode = sanitizeMatchMode(meta.matchMode || this.matchMode);
      this.maxPlayers = this.matchMode === '1v1' ? 2 : 4;
      this.hostSlot = 'blue';
      this.roster = [];
      this.roomCode = '';
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.opponentName = '';
      this.opponentKartId = '';
      this.remoteSteer = 0;
      this.remoteReversing = false;
      this.remoteSteers = {};
      this.remoteRevs = {};
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.mapId = normalizeMapId(meta.mapId, meta.mapIndex);
      this.arenaTheme = meta.arenaTheme || DEFAULT_ARENA_THEME;
      this.rules = meta.rules || { bestOf: 5, maxRounds: 5, targetScore: 3 };
      this.matchDurationMs = sanitizeMatchDurationMs(meta.matchDurationMs !== undefined ? meta.matchDurationMs : this.matchDurationMs);
      return this.connectAndRun({
        type: 'quick_match',
        matchMode: this.matchMode,
        matchDurationMs: this.matchDurationMs,
        playerName: meta.playerName || 'XYZ',
        kartId: meta.kartId || 'default',
        mapId: this.mapId,
        mapIndex: getMapIndex(this.mapId),
        arenaTheme: this.arenaTheme,
        rules: this.rules,
      });
    }

    cancelQuickMatch() {
      if (this.isConnected()) {
        this.safeSend({ type: 'cancel_match' });
      }
      if (this.status === 'queueing') {
        this.status = 'idle';
        this.message = '';
        this.emitState();
      }
    }

    createRoom(rawCode, meta = {}) {
      const code = normalizeRoomCode(rawCode) || generateRoomCode();
      this.roomMode = 'custom';
      this.matchMode = sanitizeMatchMode(meta.matchMode || this.matchMode);
      this.maxPlayers = this.matchMode === '1v1' ? 2 : 4;
      this.hostSlot = 'blue';
      this.roster = [];
      this.roomCode = code;
      this.slot = 'blue';
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.opponentName = '';
      this.opponentKartId = '';
      this.remoteSteer = 0;
      this.remoteReversing = false;
      this.remoteSteers = {};
      this.remoteRevs = {};
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.mapId = normalizeMapId(meta.mapId, meta.mapIndex);
      this.arenaTheme = meta.arenaTheme || DEFAULT_ARENA_THEME;
      this.rules = meta.rules || { bestOf: 5, maxRounds: 5, targetScore: 3 };
      this.matchDurationMs = sanitizeMatchDurationMs(meta.matchDurationMs !== undefined ? meta.matchDurationMs : this.matchDurationMs);
      this.connectAndRun({
        type: 'create',
        roomCode: code,
        matchMode: this.matchMode,
        matchDurationMs: this.matchDurationMs,
        playerName: meta.playerName || 'XYZ',
        kartId: meta.kartId || 'default',
        mapId: this.mapId,
        mapIndex: getMapIndex(this.mapId),
        arenaTheme: this.arenaTheme,
        rules: this.rules,
        autoReady: Boolean(meta.autoReady),
      });
      return code;
    }

    joinRoom(rawCode, meta = {}) {
      const code = normalizeRoomCode(rawCode);
      if (code.length !== 6) {
        this.status = 'error';
        this.message = 'ENTER 6-CHAR CODE';
        this.emitState();
        return '';
      }
      this.roomMode = 'custom';
      this.roster = [];
      this.roomCode = code;
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.opponentName = '';
      this.opponentKartId = '';
      this.remoteSteer = 0;
      this.remoteReversing = false;
      this.remoteSteers = {};
      this.remoteRevs = {};
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.connectAndRun({
        type: 'join',
        roomCode: code,
        playerName: meta.playerName || 'XYZ',
        kartId: meta.kartId || 'default',
        autoReady: Boolean(meta.autoReady),
      });
      return code;
    }

    updateRoom(meta = {}) {
      if (!this.isConnected() || !this.roomCode || !this.isHost()) return false;
      if (typeof meta.mapId === 'string' || Number.isInteger(meta.mapIndex)) {
        this.mapId = normalizeMapId(meta.mapId, meta.mapIndex);
      }
      if (typeof meta.arenaTheme === 'string') this.arenaTheme = meta.arenaTheme;
      if (typeof meta.matchMode === 'string') {
        this.matchMode = sanitizeMatchMode(meta.matchMode);
        this.maxPlayers = this.matchMode === '1v1' ? 2 : 4;
      }
      if (meta.matchDurationMs !== undefined) {
        this.matchDurationMs = sanitizeMatchDurationMs(meta.matchDurationMs);
      }
      if (meta.rules && typeof meta.rules === 'object') this.rules = meta.rules;
      return this.safeSend({
        type: 'update_room',
        roomCode: this.roomCode,
        matchMode: this.matchMode,
        matchDurationMs: this.matchDurationMs,
        mapId: this.mapId,
        mapIndex: getMapIndex(this.mapId),
        arenaTheme: this.arenaTheme,
        rules: this.rules,
      });
    }

    sendReady(ready = true) {
      this.localReady = Boolean(ready);
      const sent = this.safeSend({
        type: 'ready',
        roomCode: this.roomCode,
        ready: this.localReady,
      });
      if (this.players >= 2 && this.localReady && this.remoteReady) {
        this.readyCount = 2;
        this.status = 'ready';
      }
      this.emitState();
      return sent;
    }

    sendStart() {
      if (!this.isReadyToStart()) return false;
      return this.safeSend({
        type: 'start',
        roomCode: this.roomCode,
      });
    }

    sendInput(steer, fireSkill = false, reversing = false) {
      if (!this.isConnected() || !this.roomCode) return false;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const clamped = round2(Math.max(-2, Math.min(2, Number(steer) || 0)));
      const rev = Boolean(reversing);
      const elapsed = now - this.lastSentAt;
      const changed = Math.abs(clamped - this.lastSentSteer) >= 0.02 || rev !== this.lastSentReversing;
      if (!fireSkill) {
        // Hard-cap active input sends at ~18 Hz (55ms); skip redundant unchanged packets until keepalive (500ms)
        if (elapsed < INPUT_SEND_INTERVAL_MS) return false;
        if (!changed && elapsed < INPUT_KEEPALIVE_MS) return false;
      }
      if (fireSkill) {
        this.localSkillSeq += 1;
      }
      this.localInputSeq += 1;
      this.lastSentSteer = clamped;
      this.lastSentReversing = rev;
      this.lastSentAt = now;
      const sent = this.safeSend({
        type: 'input',
        seq: this.localInputSeq,
        steer: clamped,
        reversing: rev,
        fireSkill: Boolean(fireSkill),
        skillSeq: this.localSkillSeq,
      }, !fireSkill);
      if (sent) this._diagTx += 1;
      return sent;
    }

    sendStateSync(snapshot, force = false) {
      if (!this.isConnected() || !this.roomCode || !VALID_SLOTS.has(this.slot) || !snapshot) return false;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsed = now - this.lastStateSyncAt;
      const minGap = force ? STATE_FORCE_MIN_INTERVAL_MS : STATE_SYNC_INTERVAL_MS;
      if (elapsed < minGap) return false;
      const sig = JSON.stringify(snapshot);
      if (!force && sig === this.lastStateSig && elapsed < STATE_KEEPALIVE_MS) return false;
      this.lastStateSig = sig;
      this.lastStateSyncAt = now;
      this.localStateSeq += 1;
      const monoTs = Math.max(Math.round(now), (this._lastStateSentTs || 0) + 1);
      this._lastStateSentTs = monoTs;
      const halfRttMs = Number.isFinite(this.rttMs) ? Math.min(140, Math.max(0, Math.round(this.rttMs * 0.5))) : 0;
      const sent = this.safeSend({
        type: 'state_sync',
        seq: this.localStateSeq,
        t: monoTs,
        hr: halfRttMs,
        snapshot,
      }, !force);
      if (sent) this._diagTx += 1;
      return sent;
    }

    getHalfRttMs() {
      return Number.isFinite(this.rttMs) ? Math.min(140, Math.max(0, Math.round(this.rttMs * 0.5))) : 0;
    }

    resetSyncSeqs(fullReset = false) {
      // Keep seq strictly monotonic across rounds on the same socket so in-flight packets
      // from a round transition can NEVER poison the next round's seq check!
      if (fullReset) {
        this.localInputSeq = 0;
        this.lastRemoteInputSeq = 0;
        this.lastRemoteInputSeqBySlot = {};
        this.localStateSeq = 0;
        this.lastRemoteStateSeq = 0;
        this.lastRemoteStateSeqBySlot = {};
      }
      this.lastStateSig = '';
      this.lastStateSyncAt = 0;
    }

    getSlotTeam(slot) {
      return getSlotTeam(slot);
    }

    areTeammates(slotA, slotB) {
      if (!slotA || !slotB) return false;
      if (slotA === slotB) return true;
      return this.matchMode === '2v2' && getSlotTeam(slotA) === getSlotTeam(slotB);
    }

    getFfaCeremonyPairs(rawSlots = null) {
      const base = Array.isArray(rawSlots) && rawSlots.length > 0
        ? rawSlots.filter((s) => VALID_SLOTS.has(s))
        : (Array.isArray(this.roster) && this.roster.length > 0
          ? this.roster.map((p) => p && p.slot).filter((s) => VALID_SLOTS.has(s))
          : ['blue', 'cyan', 'red', 'orange']);
      const unique = [];
      for (const s of base) {
        if (!unique.includes(s)) unique.push(s);
      }
      if (unique.length < 2) return unique.length === 1 ? [[unique[0]]] : [];
      if (unique.length === 2) return [[unique[0], unique[1]]];
      if (unique.length === 3) return [[unique[0], unique[1]], [unique[2]]];
      // Deterministic room-synced pairing from roomCode so all 4 clients see identical Side A & Side B pairs
      const seedStr = String(this.roomCode || 'FFA4P');
      let h = 0;
      for (let i = 0; i < seedStr.length; i += 1) {
        h = ((h * 31) + seedStr.charCodeAt(i)) >>> 0;
      }
      const modeIdx = h % 3;
      if (modeIdx === 1) return [[unique[0], unique[2]], [unique[1], unique[3]]];
      if (modeIdx === 2) return [[unique[0], unique[3]], [unique[1], unique[2]]];
      return [[unique[0], unique[1]], [unique[2], unique[3]]];
    }

    sendMatchEvent(eventName, payload = {}) {
      if (!this.isConnected() || !this.roomCode) return false;
      const evName = String(eventName || '');
      const cleanPayload = payload && typeof payload === 'object' ? { ...payload } : {};
      if (evName === 'hit_confirm' && cleanPayload.kind !== 'danger' && cleanPayload.owner && cleanPayload.target && this.areTeammates(cleanPayload.owner, cleanPayload.target)) {
        return false; // full friendly-fire immunity in 2v2 TEAM
      }
      if ((evName === 'projectile_fired' || evName === 'projectile_spawn' || evName === 'skill_used' || evName === 'skill_fired') && !cleanPayload.owner && VALID_SLOTS.has(this.slot)) {
        cleanPayload.owner = this.slot;
      }
      if ((evName === 'powerup_spawn' || evName === 'projectile_spawn' || evName === 'skill_fired' || evName === 'projectile_fired' || evName === 'skill_used') && !Number.isFinite(Number(cleanPayload.createdAt))) {
        cleanPayload.createdAt = this.getServerNow();
      }
      const sent = this.safeSend({
        type: 'match_event',
        roomCode: this.roomCode,
        event: evName,
        payload: cleanPayload,
      }, false);
      if (sent) this._diagTx += 1;
      return sent;
    }

    getRemoteSteer(slot = '') {
      if (slot && Object.prototype.hasOwnProperty.call(this.remoteSteers, slot)) {
        return this.remoteSteers[slot];
      }
      return this.remoteSteer;
    }

    getRemoteReversing(slot = '') {
      if (slot && Object.prototype.hasOwnProperty.call(this.remoteRevs, slot)) {
        return Boolean(this.remoteRevs[slot]);
      }
      return Boolean(this.remoteReversing);
    }

    consumeRemoteSkill() {
      if (!this.remoteSkillPending) return false;
      this.remoteSkillPending = false;
      return true;
    }

    setPlaying(playing) {
      if (!this.isConnected() && this.players < 2) return;
      if (playing) {
        this.status = 'playing';
        this.startPingLoop();
      } else {
        this.stopPingLoop();
        this.localReady = false;
        this.remoteReady = false;
        this.readyCount = 0;
        this.remoteSteer = 0;
        this.remoteReversing = false;
        this.remoteSkillPending = false;
        this.status = this.players >= 2 ? 'ready' : 'waiting';
        if (this.isConnected() && this.roomCode) {
          this.safeSend({ type: 'ready', roomCode: this.roomCode, ready: false });
        }
      }
      this.emitState();
    }

    handleMessage(rawData) {
      let data = null;
      try {
        data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
      } catch (_) {
        return;
      }
      if (!data || typeof data !== 'object') return;
      const type = String(data.type || '').toLowerCase();

      if (type === 'pong') {
        const ct = Number(data.ct);
        const cws = Number(data.cws);
        let sample = 0;
        if (Number.isFinite(ct) && ct > 0) {
          const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
          sample = Math.max(0, Math.round(now - ct));
          this.rttMs = this.rttMs === null ? sample : Math.round(this.rttMs * 0.7 + sample * 0.3);
        }
        const st = Number.isFinite(Number(data.serverTime)) ? Number(data.serverTime) : Number(data.ts);
        if (Number.isFinite(st) && st > 0) {
          this.applyServerTimeSample(st, sample, Number.isFinite(cws) ? cws : 0);
        }
        return;
      }

      if (type === 'queued') {
        this.roomMode = 'quick';
        this.status = 'queueing';
        this.players = 1;
        if (Number.isFinite(Number(data.serverTime)) && Number(data.serverTime) > 0 && !this._clockSynced) {
          this.applyServerTimeSample(Number(data.serverTime), this.rttMs || 0, 0);
          this.sendPing(); // immediate RTT-corrected clock offset probe on room join
        }
        this.message = '';
        this.emitState();
        return;
      }

      if (type === 'queue_cancelled') {
        this.status = 'idle';
        this.players = 0;
        if (Number.isFinite(Number(data.serverTime)) && Number(data.serverTime) > 0 && !this._clockSynced) {
          this.applyServerTimeSample(Number(data.serverTime), this.rttMs || 0, 0);
          this.sendPing(); // immediate RTT-corrected clock offset probe on room join
        }
        this.message = '';
        this.emitState();
        return;
      }

      if (
        type === 'room_state' ||
        type === 'created' ||
        type === 'joined' ||
        type === 'matched' ||
        type === 'ready' ||
        type === 'player_joined'
      ) {
        if (data.roomCode) {
          this.roomCode = normalizeRoomCode(String(data.roomCode)) || this.roomCode;
        }
        if (data.roomMode === 'quick' || data.roomMode === 'custom') {
          this.roomMode = data.roomMode;
        }
        if (typeof data.matchMode === 'string') {
          this.matchMode = sanitizeMatchMode(data.matchMode);
          this.maxPlayers = Number.isFinite(Number(data.maxPlayers)) ? Math.max(2, Math.min(4, Math.floor(Number(data.maxPlayers)))) : (this.matchMode === '1v1' ? 2 : 4);
        }
        if (VALID_SLOTS.has(data.hostSlot)) {
          this.hostSlot = data.hostSlot;
        }
        if (Array.isArray(data.roster)) {
          this.roster = data.roster;
        }
        if ((typeof data.mapId === 'string' && data.mapId) || Number.isInteger(data.mapIndex)) {
          this.mapId = normalizeMapId(data.mapId, data.mapIndex);
        }
        if (typeof data.arenaTheme === 'string' && data.arenaTheme) {
          this.arenaTheme = data.arenaTheme;
        }
        if (data.rules && typeof data.rules === 'object') {
          this.rules = data.rules;
        }
        if (data.matchDurationMs !== undefined) {
          this.matchDurationMs = sanitizeMatchDurationMs(data.matchDurationMs);
        }
        const syncedEndsAt = Number(data.matchEndsAt || data.roundEndsAt);
        if (Number.isFinite(syncedEndsAt) && syncedEndsAt > 0) {
          this.roundEndsAt = Math.floor(syncedEndsAt);
          this.matchEndsAt = this.roundEndsAt;
        }
        if (typeof data.opponentName === 'string') {
          this.opponentName = data.opponentName;
        }
        if (typeof data.opponentKartId === 'string') {
          this.opponentKartId = data.opponentKartId;
        }
        if (VALID_SLOTS.has(data.slot)) {
          this.slot = data.slot;
        } else if (type === 'created' && !this.slot) {
          this.slot = 'blue';
        } else if (type === 'joined' && !this.slot) {
          this.slot = 'red';
        }
        if (typeof data.players === 'number') {
          this.players = Math.max(0, Math.min(4, Math.floor(data.players)));
        } else if (type === 'created') {
          this.players = Math.max(this.players, 1);
        } else if (type === 'joined' || type === 'matched' || type === 'player_joined') {
          this.players = Math.max(this.players, 2);
        }
        if (typeof data.readyCount === 'number') {
          this.readyCount = Math.max(0, Math.min(4, Math.floor(data.readyCount)));
        } else if (typeof data.ready === 'boolean' && data.ready && this.players >= 2) {
          this.readyCount = this.players;
        }
        if (typeof data.localReady === 'boolean') {
          this.localReady = data.localReady;
        }
        if (typeof data.remoteReady === 'boolean') {
          this.remoteReady = data.remoteReady;
        } else if (this.readyCount >= 2) {
          this.localReady = true;
          this.remoteReady = true;
        }
        if (Number.isFinite(Number(data.serverTime)) && Number(data.serverTime) > 0 && !this._clockSynced) {
          this.applyServerTimeSample(Number(data.serverTime), this.rttMs || 0, 0);
          this.sendPing(); // immediate RTT-corrected clock offset probe on room join
        }
        this.message = '';
        if (data.started) {
          if (Number.isFinite(Number(data.serverTime)) && Number(data.serverTime) > 0 && !this._clockSynced) {
          this.applyServerTimeSample(Number(data.serverTime), this.rttMs || 0, 0);
        }
        this.status = 'playing';
          this.emitState();
          // Wait for explicit 'start' event to launch match once
          return;
        }
        this.status = this.players >= 2 ? 'ready' : 'waiting';
        this.emitState();
        return;
      }

      if (type === 'start') {
        if (typeof data.matchMode === 'string') {
          this.matchMode = sanitizeMatchMode(data.matchMode);
          this.maxPlayers = Number.isFinite(Number(data.maxPlayers)) ? Math.max(2, Math.min(4, Math.floor(Number(data.maxPlayers)))) : (this.matchMode === '1v1' ? 2 : 4);
        }
        if (VALID_SLOTS.has(data.hostSlot)) {
          this.hostSlot = data.hostSlot;
        }
        if (Array.isArray(data.roster)) {
          this.roster = data.roster;
          this.players = Math.max(2, Math.min(4, data.roster.length));
        } else {
          this.players = Math.max(2, this.players);
        }
        this.readyCount = this.players;
        this.localReady = true;
        this.remoteReady = true;
        if (data.roomCode) {
          this.roomCode = normalizeRoomCode(String(data.roomCode)) || this.roomCode;
        }
        if (data.roomMode === 'quick' || data.roomMode === 'custom') {
          this.roomMode = data.roomMode;
        }
        if ((typeof data.mapId === 'string' && data.mapId) || Number.isInteger(data.mapIndex)) {
          this.mapId = normalizeMapId(data.mapId, data.mapIndex);
        }
        if (typeof data.arenaTheme === 'string' && data.arenaTheme) {
          this.arenaTheme = data.arenaTheme;
        }
        if (data.rules && typeof data.rules === 'object') {
          this.rules = data.rules;
        }
        if (data.matchDurationMs !== undefined) {
          this.matchDurationMs = sanitizeMatchDurationMs(data.matchDurationMs);
        }
        const syncedEndsAt = Number(data.matchEndsAt || data.roundEndsAt);
        if (Number.isFinite(syncedEndsAt) && syncedEndsAt > 0) {
          this.roundEndsAt = Math.floor(syncedEndsAt);
          this.matchEndsAt = this.roundEndsAt;
        }
        if (Number.isFinite(Number(data.serverTime)) && Number(data.serverTime) > 0 && !this._clockSynced) {
          this.applyServerTimeSample(Number(data.serverTime), this.rttMs || 0, 0);
        }
        this.status = 'playing';
        if (Number.isFinite(Number(data.serverTime)) && Number(data.serverTime) > 0 && !this._clockSynced) {
          this.applyServerTimeSample(Number(data.serverTime), this.rttMs || 0, 0);
          this.sendPing(); // immediate RTT-corrected clock offset probe on room join
        }
        this.message = '';
        this.resetSyncSeqs(false);
        this.resetDiagnostics();
        this.startPingLoop();
        this.emitState();
        const startKey = `${this.roomCode}|${this.roundEndsAt || 0}|${this.mapId}|${this.matchMode}`;
        if (this._lastStartedKey !== startKey) {
          this._lastStartedKey = startKey;
          if (this.onMatchStart) {
            try { this.onMatchStart(data); } catch (_) {}
          }
        }
        return;
      }

      if (type === 'input') {
        const fromSlot = data.fromSlot || data.slot || '';
        if (fromSlot && this.slot && fromSlot === this.slot) return;
        this._diagRx += 1;
        const inSeq = Number.isFinite(Number(data.seq)) ? Math.floor(Number(data.seq)) : 0;
        const prevInSeq = fromSlot ? (this.lastRemoteInputSeqBySlot[fromSlot] || 0) : this.lastRemoteInputSeq;
        if (inSeq > 0 && !data.fireSkill && inSeq <= prevInSeq) {
          this._diagDroppedWindow += 1;
          this._diagDroppedTotal += 1;
          return; // drop stale input
        }
        if (inSeq > prevInSeq) {
          if (fromSlot) this.lastRemoteInputSeqBySlot[fromSlot] = inSeq;
          if (inSeq > this.lastRemoteInputSeq) this.lastRemoteInputSeq = inSeq;
        }
        const steer = Number(data.steer);
        if (Number.isFinite(steer)) {
          const clampedSteer = Math.max(-2, Math.min(2, steer));
          this.remoteSteer = clampedSteer;
          if (fromSlot) this.remoteSteers[fromSlot] = clampedSteer;
        }
        this.remoteReversing = Boolean(data.reversing);
        if (fromSlot) this.remoteRevs[fromSlot] = Boolean(data.reversing);
        const seq = Number(data.skillSeq) || 0;
        if (data.fireSkill || (seq > 0 && seq > this.lastRemoteSkillSeq)) {
          this.lastRemoteSkillSeq = Math.max(this.lastRemoteSkillSeq, seq);
          this.remoteSkillPending = true;
        }
        return;
      }

      if (type === 'state_sync') {
        const fromSlot = data.fromSlot || data.slot || '';
        if (fromSlot && this.slot && fromSlot === this.slot) return; // never apply own echo
        this._diagRx += 1;
        const stSeq = Number.isFinite(Number(data.seq)) ? Math.floor(Number(data.seq)) : 0;
        const prevStSeq = fromSlot ? (this.lastRemoteStateSeqBySlot[fromSlot] || 0) : this.lastRemoteStateSeq;
        if (stSeq > 0 && stSeq <= prevStSeq) {
          this._diagDroppedWindow += 1;
          this._diagDroppedTotal += 1;
          return; // drop stale/out-of-order snapshot for this peer slot
        }
        if (stSeq > prevStSeq) {
          if (fromSlot) this.lastRemoteStateSeqBySlot[fromSlot] = stSeq;
          if (stSeq > this.lastRemoteStateSeq) this.lastRemoteStateSeq = stSeq;
        }
        if (this.onStateSync && data.snapshot) {
          const senderHalfRtt = Number.isFinite(Number(data.hr)) ? Math.min(140, Math.max(0, Math.round(Number(data.hr)))) : 0;
          try { this.onStateSync(data.snapshot, fromSlot, Number(data.t) || 0, senderHalfRtt); } catch (_) {}
        }
        return;
      }

      if (type === 'player_left') {
        if (VALID_SLOTS.has(data.hostSlot)) this.hostSlot = data.hostSlot;
        if (Array.isArray(data.roster)) this.roster = data.roster;
        if (typeof data.players === 'number') this.players = Math.max(0, Math.min(4, Math.floor(data.players)));
        if (data.leftSlot) {
          delete this.remoteSteers[data.leftSlot];
          delete this.remoteRevs[data.leftSlot];
          delete this.lastRemoteStateSeqBySlot[data.leftSlot];
          delete this.lastRemoteInputSeqBySlot[data.leftSlot];
        }
        this.emitState();
        if (this.onPlayerLeft) {
          try { this.onPlayerLeft(data); } catch (_) {}
        }
        return;
      }

      if (type === 'match_event') {
        this._diagRx += 1;
        const rawNextEnds = data.payload ? Number(data.payload.matchEndsAt || data.payload.roundEndsAt) : 0;
        const nextRoundEnds = Number.isFinite(rawNextEnds) && rawNextEnds > 0
          ? Math.floor(rawNextEnds)
          : 0;
        if (data.payload && data.payload.matchDurationMs !== undefined) {
          this.matchDurationMs = sanitizeMatchDurationMs(data.payload.matchDurationMs);
        }
        if (data.event === 'round_started' && nextRoundEnds > 0) {
          if (nextRoundEnds === this._lastRoundStartedTs) return; // dedupe duplicate round_started
          this._lastRoundStartedTs = nextRoundEnds;
        }
        if (data.event === 'round_started' || data.event === 'next_round' || data.event === 'sudden_death' || data.event === 'rematch') {
          this.resetSyncSeqs(false);
        }
        if (nextRoundEnds > 0) {
          this.roundEndsAt = nextRoundEnds;
          this.matchEndsAt = nextRoundEnds;
        }
        if (this.onMatchEvent && data.event) {
          const evPayload = data.payload && typeof data.payload === 'object' ? { ...data.payload } : {};
          if (data.event === 'hit_confirm' && evPayload.kind !== 'danger' && evPayload.owner && evPayload.target && this.areTeammates(evPayload.owner, evPayload.target)) {
            return; // block friendly-fire hit_confirm in 2v2 TEAM
          }
          if (data.event === 'projectile_fired' || data.event === 'projectile_spawn' || data.event === 'skill_used' || data.event === 'skill_fired') {
            const rawOwner = typeof evPayload.owner === 'string' ? evPayload.owner.toLowerCase() : '';
            if (rawOwner === 'host') evPayload.owner = this.hostSlot || 'blue';
            else if (rawOwner === 'joiner') evPayload.owner = 'red';
            else if (!VALID_SLOTS.has(rawOwner) && VALID_SLOTS.has(data.fromSlot)) {
              evPayload.owner = data.fromSlot;
            }
          }
          try { this.onMatchEvent(data.event, evPayload, data.fromSlot || ''); } catch (_) {}
        }
        return;
      }

      if (type === 'opponent_left' || type === 'forfeit_win' || type === 'left') {
        const isForfeitWin = Boolean(data.forfeitWin || type === 'forfeit_win' || this.status === 'playing');
        const winnerSlot = (VALID_SLOTS.has(data.winner) || data.winner === 'blue' || data.winner === 'red')
          ? data.winner
          : (this.slot || 'blue');
        const reason = typeof data.reason === 'string' ? data.reason : 'disconnect';
        const matchMode = typeof data.matchMode === 'string' ? sanitizeMatchMode(data.matchMode) : this.matchMode;
        const roster = Array.isArray(data.roster) ? data.roster : this.roster.slice();
        this.readyCount = 0;
        this.localReady = false;
        this.remoteReady = false;
        this.opponentName = '';
        this.opponentKartId = '';
        this.remoteSteer = 0;
        this.remoteReversing = false;
        this.remoteSteers = {};
        this.remoteRevs = {};
        this.remoteSkillPending = false;
        this.roundEndsAt = 0;
        this.matchEndsAt = 0;
        this._lastStartedKey = '';
        this._lastRoundStartedTs = 0;
        if (isForfeitWin) {
          this.stopPingLoop();
          this.roomCode = '';
          this.players = 0;
          this.roster = [];
          this.status = 'idle';
          this.message = 'Opponent left';
        } else {
          this.stopPingLoop();
          this.players = Math.max(1, roster.length || 1);
          this.roster = roster;
          this.status = 'waiting';
          this.message = 'Opponent left';
        }
        this.emitState();
        if (this.onOpponentLeft) {
          try {
            this.onOpponentLeft({
              forfeitWin: isForfeitWin,
              winner: winnerSlot,
              matchMode,
              roster,
              reason,
              roomCode: data.roomCode || '',
            });
          } catch (_) {}
        }
        return;
      }

      if (type === 'error') {
        this.status = 'error';
        this.message = typeof data.message === 'string' ? data.message : 'Room error';
        this.emitState();
      }
    }

    closeSocketOnly(keepRetry = false) {
      this.stopPingLoop();
      if (!keepRetry) {
        this.clearRetryTimer();
      }
      const old = this.ws;
      this.ws = null;
      if (old) {
        this.intentionallyClosing = true;
        try { old.close(); } catch (_) {}
      }
    }

    leaveMatch(reason = 'quit') {
      if (this.isConnected() && this.roomCode) {
        this.safeSend({ type: 'leave', roomCode: this.roomCode, reason: String(reason || 'quit').slice(0, 20) });
      }
      this.disconnect();
    }

    disconnect() {
      this.clearRetryTimer();
      this.lastAttemptAction = null;
      this.retryCount = 0;
      if (this.isConnected()) {
        if (this.status === 'queueing') {
          this.safeSend({ type: 'cancel_match' });
        }
        if (this.roomCode) {
          this.safeSend({ type: 'leave', roomCode: this.roomCode });
        }
      }
      this.closeSocketOnly();
      this.pendingAction = null;
      this.status = 'idle';
      this.roomMode = 'custom';
      this.hostSlot = 'blue';
      this.roster = [];
      this.roomCode = '';
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.opponentName = '';
      this.opponentKartId = '';
      this.remoteSteer = 0;
      this.remoteReversing = false;
      this.remoteSteers = {};
      this.remoteRevs = {};
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.resetSyncSeqs(true);
      this.resetDiagnostics();
      this.rttMs = null;
      this.serverClockOffsetMs = 0;
      this._clockSynced = false;
      this.lastSentAt = 0;
      this._lastStartedKey = '';
      this._lastRoundStartedTs = 0;
      this.roundEndsAt = 0;
      this.matchEndsAt = 0;
      this.arenaTheme = DEFAULT_ARENA_THEME;
      this.message = '';
      this.emitState();
    }
  }

  DangerNet1v1.PROD_BACKEND_URL = PROD_BACKEND_URL;
  DangerNet1v1.DEFAULT_WS_URL = LOCAL_FALLBACK_WS_URL;
  DangerNet1v1.DEFAULT_ARENA_THEME = DEFAULT_ARENA_THEME;
  DangerNet1v1.normalizeRoomCode = normalizeRoomCode;
  DangerNet1v1.generateRoomCode = generateRoomCode;
  DangerNet1v1.resolveWsUrl = resolveWsUrl;

  if (typeof window !== 'undefined') {
    window.DangerNet1v1 = DangerNet1v1;
  }
})();
