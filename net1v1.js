(() => {
  'use strict';

  const DEFAULT_WS_URL = 'ws://localhost:8080';
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const INPUT_HEARTBEAT_MS = 55;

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

  function resolveWsUrl(explicitUrl, element) {
    if (typeof explicitUrl === 'string' && explicitUrl.trim()) {
      return explicitUrl.trim();
    }
    if (typeof window !== 'undefined' && typeof window.DANGER_WS_URL === 'string' && window.DANGER_WS_URL.trim()) {
      return window.DANGER_WS_URL.trim();
    }
    if (element && element.dataset && typeof element.dataset.wsUrl === 'string' && element.dataset.wsUrl.trim()) {
      return element.dataset.wsUrl.trim();
    }
    if (typeof document !== 'undefined') {
      const lobby = document.getElementById('start-overlay');
      if (lobby && lobby.dataset && typeof lobby.dataset.wsUrl === 'string' && lobby.dataset.wsUrl.trim()) {
        return lobby.dataset.wsUrl.trim();
      }
      if (document.body && document.body.dataset && typeof document.body.dataset.wsUrl === 'string' && document.body.dataset.wsUrl.trim()) {
        return document.body.dataset.wsUrl.trim();
      }
    }
    return DEFAULT_WS_URL;
  }

  class DangerNet1v1 {
    constructor(options = {}) {
      this.explicitUrl = options.wsUrl || '';
      this.element = options.element || null;
      this.onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;
      this.onMatchStart = typeof options.onMatchStart === 'function' ? options.onMatchStart : null;
      this.ws = null;
      this.status = 'idle';
      this.roomCode = '';
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.message = '';
      this.pendingAction = null;
      this.remoteSteer = 0;
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.localSkillSeq = 0;
      this.lastSentSteer = 0;
      this.lastSentAt = 0;
      this.intentionallyClosing = false;
    }

    getWsUrl() {
      return resolveWsUrl(this.explicitUrl, this.element);
    }

    isConnected() {
      return Boolean(this.ws && this.ws.readyState === 1);
    }

    isReadyToStart() {
      return this.players >= 2 && (this.readyCount >= 2 || (this.localReady && this.remoteReady) || this.status === 'playing');
    }

    getStatusText() {
      if (this.status === 'connecting') return 'CONNECTING...';
      if (this.status === 'offline') return 'NO WS SERVER';
      if (this.status === 'error') return this.message ? this.message.toUpperCase().slice(0, 26) : 'ROOM ERROR';
      if (this.players >= 2 && (this.readyCount >= 2 || this.status === 'playing')) {
        return 'READY 2/2';
      }
      if (this.players >= 2) {
        const slotText = this.slot ? `SLOT: ${this.slot.toUpperCase()}` : 'CONNECTED';
        return this.localReady ? `${slotText} · WAIT P2` : `${slotText} · 2/2`;
      }
      if (this.status === 'waiting') {
        const slotText = this.slot ? `SLOT: ${this.slot.toUpperCase()}` : 'ROOM';
        return `${slotText} · WAITING`;
      }
      return 'OFFLINE · 0/2';
    }

    getState() {
      return {
        status: this.status,
        wsUrl: this.getWsUrl(),
        roomCode: this.roomCode,
        slot: this.slot,
        players: this.players,
        readyCount: this.readyCount,
        localReady: this.localReady,
        remoteReady: this.remoteReady,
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

    safeSend(payload) {
      if (!this.isConnected()) return false;
      try {
        this.ws.send(JSON.stringify(payload));
        return true;
      } catch (_) {
        return false;
      }
    }

    connectAndRun(action) {
      this.pendingAction = action;
      const wsUrl = this.getWsUrl();
      if (this.isConnected()) {
        const pending = this.pendingAction;
        this.pendingAction = null;
        if (pending) this.safeSend(pending);
        return true;
      }
      this.closeSocketOnly();
      if (typeof WebSocket !== 'function') {
        this.status = 'offline';
        this.message = 'WebSocket unavailable';
        this.emitState();
        return false;
      }
      this.status = 'connecting';
      this.message = wsUrl;
      this.emitState();
      try {
        const socket = new WebSocket(wsUrl);
        this.ws = socket;
        this.intentionallyClosing = false;
        socket.addEventListener('open', () => {
          if (this.ws !== socket) return;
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
          this.players = 0;
          this.readyCount = 0;
          this.slot = null;
          this.localReady = false;
          this.remoteReady = false;
          this.status = 'offline';
          this.message = 'WS offline';
          this.emitState();
        });
        socket.addEventListener('close', () => {
          if (this.ws !== socket) return;
          this.ws = null;
          this.pendingAction = null;
          this.remoteSteer = 0;
          this.remoteSkillPending = false;
          if (!this.intentionallyClosing && this.status !== 'offline' && this.status !== 'error') {
            this.players = 0;
            this.readyCount = 0;
            this.slot = null;
            this.localReady = false;
            this.remoteReady = false;
            this.status = 'offline';
            this.message = 'Disconnected';
            this.emitState();
          }
          this.intentionallyClosing = false;
        });
        return true;
      } catch (_) {
        this.ws = null;
        this.pendingAction = null;
        this.status = 'offline';
        this.message = 'WS offline';
        this.emitState();
        return false;
      }
    }

    createRoom(rawCode, meta = {}) {
      const code = normalizeRoomCode(rawCode) || generateRoomCode();
      this.roomCode = code;
      this.slot = 'blue';
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.remoteSteer = 0;
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.connectAndRun({
        type: 'create',
        roomCode: code,
        playerName: meta.playerName || 'XYZ',
        kartId: meta.kartId || 'default',
        mapId: meta.mapId || 'neon_grid',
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
      this.roomCode = code;
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.remoteSteer = 0;
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.connectAndRun({
        type: 'join',
        roomCode: code,
        playerName: meta.playerName || 'XYZ',
        kartId: meta.kartId || 'default',
      });
      return code;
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

    sendInput(steer, fireSkill = false) {
      if (!this.isConnected() || !this.roomCode) return false;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const clamped = Math.max(-2, Math.min(2, Number(steer) || 0));
      const changed = Math.abs(clamped - this.lastSentSteer) > 0.01;
      if (!fireSkill && !changed && now - this.lastSentAt < INPUT_HEARTBEAT_MS) {
        return false;
      }
      if (fireSkill) {
        this.localSkillSeq += 1;
      }
      this.lastSentSteer = clamped;
      this.lastSentAt = now;
      return this.safeSend({
        type: 'input',
        roomCode: this.roomCode,
        steer: Number(clamped.toFixed(3)),
        fireSkill: Boolean(fireSkill),
        skillSeq: this.localSkillSeq,
      });
    }

    getRemoteSteer() {
      return this.remoteSteer;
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
      } else {
        this.localReady = false;
        this.remoteReady = false;
        this.readyCount = 0;
        this.remoteSteer = 0;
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
      if (type === 'room_state' || type === 'created' || type === 'joined' || type === 'ready' || type === 'player_joined') {
        if (data.roomCode) {
          this.roomCode = normalizeRoomCode(String(data.roomCode)) || this.roomCode;
        }
        if (data.slot === 'blue' || data.slot === 'red') {
          this.slot = data.slot;
        } else if (type === 'created' && !this.slot) {
          this.slot = 'blue';
        } else if (type === 'joined' && !this.slot) {
          this.slot = 'red';
        }
        if (typeof data.players === 'number') {
          this.players = Math.max(0, Math.min(2, Math.floor(data.players)));
        } else if (type === 'created') {
          this.players = Math.max(this.players, 1);
        } else if (type === 'joined' || type === 'player_joined') {
          this.players = 2;
        }
        if (typeof data.readyCount === 'number') {
          this.readyCount = Math.max(0, Math.min(2, Math.floor(data.readyCount)));
        } else if (typeof data.ready === 'boolean' && data.ready && this.players >= 2) {
          this.readyCount = 2;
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
        this.message = '';
        if (data.started) {
          this.status = 'playing';
          this.emitState();
          if (this.onMatchStart) {
            try { this.onMatchStart(data); } catch (_) {}
          }
          return;
        }
        this.status = this.players >= 2 ? 'ready' : 'waiting';
        this.emitState();
        return;
      }
      if (type === 'start') {
        this.players = 2;
        this.readyCount = 2;
        this.localReady = true;
        this.remoteReady = true;
        this.status = 'playing';
        this.message = '';
        this.emitState();
        if (this.onMatchStart) {
          try { this.onMatchStart(data); } catch (_) {}
        }
        return;
      }
      if (type === 'input') {
        if (data.fromSlot && this.slot && data.fromSlot === this.slot) return;
        const steer = Number(data.steer);
        if (Number.isFinite(steer)) {
          this.remoteSteer = Math.max(-2, Math.min(2, steer));
        }
        const seq = Number(data.skillSeq) || 0;
        if (data.fireSkill || (seq > 0 && seq > this.lastRemoteSkillSeq)) {
          this.lastRemoteSkillSeq = Math.max(this.lastRemoteSkillSeq, seq);
          this.remoteSkillPending = true;
        }
        return;
      }
      if (type === 'opponent_left' || type === 'left') {
        this.players = 1;
        this.readyCount = 0;
        this.remoteReady = false;
        this.remoteSteer = 0;
        this.remoteSkillPending = false;
        this.status = 'waiting';
        this.message = 'Opponent left';
        this.emitState();
        return;
      }
      if (type === 'error') {
        this.status = 'error';
        this.message = typeof data.message === 'string' ? data.message : 'Room error';
        this.emitState();
      }
    }

    closeSocketOnly() {
      const old = this.ws;
      this.ws = null;
      if (old) {
        this.intentionallyClosing = true;
        try { old.close(); } catch (_) {}
      }
    }

    disconnect() {
      if (this.isConnected() && this.roomCode) {
        this.safeSend({ type: 'leave', roomCode: this.roomCode });
      }
      this.closeSocketOnly();
      this.pendingAction = null;
      this.status = 'idle';
      this.roomCode = '';
      this.slot = null;
      this.players = 0;
      this.readyCount = 0;
      this.localReady = false;
      this.remoteReady = false;
      this.remoteSteer = 0;
      this.remoteSkillPending = false;
      this.lastRemoteSkillSeq = 0;
      this.message = '';
      this.emitState();
    }
  }

  DangerNet1v1.normalizeRoomCode = normalizeRoomCode;
  DangerNet1v1.generateRoomCode = generateRoomCode;
  DangerNet1v1.DEFAULT_WS_URL = DEFAULT_WS_URL;

  if (typeof window !== 'undefined') {
    window.DangerNet1v1 = DangerNet1v1;
  }
})();
