import { io } from 'socket.io-client';
import { getThemeById } from '../data/themes.js';

const STORAGE_ROOMS_KEY = 'genfinder3d_rooms_v1';
const STORAGE_HOST_TOKENS_KEY = 'genfinder3d_host_tokens_v1';
const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function slugifyName(name) {
  const cleaned = String(name || 'celebrant')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.slice(0, 22) || 'celebrant';
}

export function generateRoomId(hostName) {
  const slug = slugifyName(hostName);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${slug}-${rand}`;
}

export function generateHostToken() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `host-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function sanitizeText(input, maxLen = 280) {
  return String(input || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function getStoredHostToken(roomId) {
  const tokens = readJsonStorage(STORAGE_HOST_TOKENS_KEY, {});
  return tokens[roomId] || null;
}

export function saveStoredHostToken(roomId, token) {
  const tokens = readJsonStorage(STORAGE_HOST_TOKENS_KEY, {});
  tokens[roomId] = token;
  writeJsonStorage(STORAGE_HOST_TOKENS_KEY, tokens);
}

export function buildShareableRoomUrl(room) {
  if (typeof window === 'undefined' || !room) return '';
  const base = `${window.location.origin}/birthday/${encodeURIComponent(room.id)}`;
  return base;
}

/**
 * Encodes minimal public room payload into URL query param (?r=...) only when operating
 * without a backend server, so static demo invite links work across tabs/devices too.
 */
export function buildShareableUrlWithFallback(room, isBackendConnected) {
  const base = buildShareableRoomUrl(room);
  if (isBackendConnected || !room) return base;
  try {
    const payload = {
      id: room.id,
      hostName: room.hostName,
      birthDateIso: room.birthDateIso,
      themeId: room.themeId,
      birthdayMessage: room.birthdayMessage,
      cakeConfig: room.cakeConfig,
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return `${base}?demo=${encodeURIComponent(encoded)}`;
  } catch {
    return base;
  }
}

export function decodeDemoRoomFromSearch(searchString) {
  try {
    const params = new URLSearchParams(searchString);
    const demo = params.get('demo');
    if (!demo) return null;
    const parsed = JSON.parse(decodeURIComponent(escape(atob(demo))));
    if (!parsed || !parsed.id || !parsed.hostName || !parsed.birthDateIso) return null;
    const theme = getThemeById(parsed.themeId);
    return {
      id: sanitizeText(parsed.id, 60),
      hostName: sanitizeText(parsed.hostName, 50),
      birthDateIso: parsed.birthDateIso,
      avatarDataUrl: null,
      themeId: theme.id,
      birthdayMessage: sanitizeText(
        parsed.birthdayMessage || `Happy Birthday, ${parsed.hostName}! Welcome to your universe.`,
        220
      ),
      cakeConfig: parsed.cakeConfig || theme.defaultCake,
      wishes: [],
      createdAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 2400) {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    window.clearTimeout(id);
  }
}

export async function createBirthdayRoom({
  hostName,
  birthDateIso,
  avatarDataUrl = null,
  themeId = 'galaxy-world',
  birthdayMessage,
  cakeConfig,
}) {
  const theme = getThemeById(themeId);
  const cleanName = sanitizeText(hostName, 50);
  const roomId = generateRoomId(cleanName);
  const hostToken = generateHostToken();

  const roomPayload = {
    id: roomId,
    hostName: cleanName,
    birthDateIso,
    avatarDataUrl,
    themeId: theme.id,
    birthdayMessage: sanitizeText(
      birthdayMessage || `Happy Birthday, ${cleanName}! Welcome to your universe.`,
      220
    ),
    cakeConfig: cakeConfig || { ...theme.defaultCake },
    wishes: [],
    createdAt: new Date().toISOString(),
  };

  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...roomPayload, hostToken }),
      });
      if (res.ok) {
        const data = await res.json();
        saveStoredHostToken(data.room.id, hostToken);
        return { room: data.room, hostToken, mode: 'live-backend' };
      }
    } catch {
      // Fallback transparently to local demo mode
    }
  }

  const rooms = readJsonStorage(STORAGE_ROOMS_KEY, {});
  rooms[roomId] = roomPayload;
  writeJsonStorage(STORAGE_ROOMS_KEY, rooms);
  saveStoredHostToken(roomId, hostToken);
  return { room: roomPayload, hostToken, mode: 'local-demo' };
}

export async function loadBirthdayRoom(roomId, searchString = '') {
  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/rooms/${encodeURIComponent(roomId)}`);
      if (res.ok) {
        const data = await res.json();
        return { room: data.room, mode: 'live-backend' };
      }
    } catch {
      // Fallback to local storage or demo query param
    }
  }

  const rooms = readJsonStorage(STORAGE_ROOMS_KEY, {});
  if (rooms[roomId]) {
    return { room: rooms[roomId], mode: 'local-demo' };
  }

  const decoded = decodeDemoRoomFromSearch(searchString);
  if (decoded) {
    rooms[decoded.id] = decoded;
    writeJsonStorage(STORAGE_ROOMS_KEY, rooms);
    return { room: decoded, mode: 'local-demo' };
  }

  return { room: null, mode: 'local-demo' };
}

export async function updateBirthdayRoom(roomId, updates, hostToken) {
  const storedToken = hostToken || getStoredHostToken(roomId);
  if (!storedToken) {
    throw new Error('Unauthorized: Only the room host can modify room settings.');
  }

  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/rooms/${encodeURIComponent(roomId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-host-token': storedToken,
        },
        body: JSON.stringify(updates),
      });
      if (res.status === 403) {
        throw new Error('Unauthorized: Host token rejected.');
      }
      if (res.ok) {
        const data = await res.json();
        return { room: data.room, mode: 'live-backend' };
      }
    } catch (err) {
      if (err.message?.includes('Unauthorized')) throw err;
    }
  }

  const rooms = readJsonStorage(STORAGE_ROOMS_KEY, {});
  const existing = rooms[roomId];
  if (!existing) throw new Error('Birthday room not found.');

  const updated = {
    ...existing,
    ...updates,
    birthdayMessage:
      updates.birthdayMessage !== undefined
        ? sanitizeText(updates.birthdayMessage, 220)
        : existing.birthdayMessage,
  };
  rooms[roomId] = updated;
  writeJsonStorage(STORAGE_ROOMS_KEY, rooms);

  if (typeof BroadcastChannel !== 'undefined') {
    const ch = new BroadcastChannel(`genfinder-room-${roomId}`);
    ch.postMessage({ type: 'room-updated', room: updated });
    ch.close();
  }

  return { room: updated, mode: 'local-demo' };
}

export async function submitBirthdayWish(roomId, { guestName, message }) {
  const cleanGuest = sanitizeText(guestName, 45);
  const cleanMsg = sanitizeText(message, 240);

  if (cleanGuest.length < 2) {
    throw new Error('Please enter your name (at least 2 characters).');
  }
  if (cleanMsg.length < 3) {
    throw new Error('Please write a birthday wish (at least 3 characters).');
  }

  // Basic client spam throttle
  const lastPostKey = `genfinder_last_wish_${roomId}`;
  const lastTs = Number(window.sessionStorage.getItem(lastPostKey) || 0);
  if (Date.now() - lastTs < 4000) {
    throw new Error('Please wait a few seconds before sending another wish.');
  }

  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/rooms/${encodeURIComponent(roomId)}/wishes`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guestName: cleanGuest, message: cleanMsg }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit birthday wish.');
      }
      window.sessionStorage.setItem(lastPostKey, String(Date.now()));
      return { wish: data.wish, room: data.room, mode: 'live-backend' };
    } catch (err) {
      if (err.message && !err.name?.includes('Abort')) {
        // Only throw validation errors from backend; otherwise fallback locally
        if (err.message.includes('Please') || err.message.includes('Too many')) throw err;
      }
    }
  }

  const rooms = readJsonStorage(STORAGE_ROOMS_KEY, {});
  const room = rooms[roomId];
  if (!room) throw new Error('Birthday room not found.');

  const duplicate = (room.wishes || []).some(
    (w) =>
      w.guestName.toLowerCase() === cleanGuest.toLowerCase() &&
      w.message.toLowerCase() === cleanMsg.toLowerCase()
  );
  if (duplicate) {
    throw new Error('This exact wish has already been posted.');
  }

  const wish = {
    id: `wish-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    guestName: cleanGuest,
    message: cleanMsg,
    createdAt: new Date().toISOString(),
  };

  room.wishes = [wish, ...(room.wishes || [])].slice(0, 60);
  rooms[roomId] = room;
  writeJsonStorage(STORAGE_ROOMS_KEY, rooms);
  window.sessionStorage.setItem(lastPostKey, String(Date.now()));

  if (typeof BroadcastChannel !== 'undefined') {
    const ch = new BroadcastChannel(`genfinder-room-${roomId}`);
    ch.postMessage({ type: 'wish-added', wish, room });
    ch.close();
  }

  return { wish, room, mode: 'local-demo' };
}

export function connectRoomRealtime(roomId, guestName, handlers = {}) {
  const {
    onRoomUpdated,
    onWishAdded,
    onCelebrate,
    onPresence,
    onModeChange,
    onPlayersSnapshot,
    onPlayerMoved,
    onPlayerLeft,
    onCakeSynced,
  } = handlers;

  if (API_BASE) {
    try {
      const socket = io(API_BASE, {
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 3,
        timeout: 3000,
      });

      socket.on('connect', () => {
        onModeChange?.('live-backend');
        socket.emit('join-room', { roomId, guestName: sanitizeText(guestName, 40) || 'Visitor' });
      });

      socket.on('connect_error', () => {
        onModeChange?.('local-demo');
      });

      socket.on('room-updated', (payload) => onRoomUpdated?.(payload));
      socket.on('wish-added', (payload) => onWishAdded?.(payload));
      socket.on('celebrate-triggered', (payload) => onCelebrate?.(payload));
      socket.on('presence-updated', (payload) => onPresence?.(payload));
      socket.on('room-players', (players) => onPlayersSnapshot?.(players));
      socket.on('player-joined', (player) => onPlayerMoved?.(player));
      socket.on('player-moved', (player) => onPlayerMoved?.(player));
      socket.on('player-left', (payload) => onPlayerLeft?.(payload));
      socket.on('cake-action-synced', (payload) => onCakeSynced?.(payload));

      return {
        mode: 'live-backend',
        triggerCelebrate: (actorName) =>
          socket.emit('trigger-celebrate', { roomId, actorName: sanitizeText(actorName, 40) }),
        sendMove: (moveState) => socket.emit('player-move', { roomId, ...moveState }),
        sendCakeAction: (cakeState) => socket.emit('cake-action', { roomId, ...cakeState }),
        disconnect: () => socket.disconnect(),
      };
    } catch {
      // Fall through to BroadcastChannel local demo
    }
  }

  onModeChange?.('local-demo');
  let channel = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(`genfinder-room-${roomId}`);
    channel.onmessage = (event) => {
      const data = event.data;
      if (data?.type === 'room-updated') onRoomUpdated?.(data.room);
      if (data?.type === 'wish-added') onWishAdded?.(data);
      if (data?.type === 'celebrate-triggered') onCelebrate?.(data);
    };
  }

  return {
    mode: 'local-demo',
    triggerCelebrate: (actorName) => {
      channel?.postMessage({ type: 'celebrate-triggered', actorName });
    },
    sendMove: () => {},
    sendCakeAction: () => {},
    disconnect: () => {
      channel?.close();
    },
  };
}
