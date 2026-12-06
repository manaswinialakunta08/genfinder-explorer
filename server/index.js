import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { readDatabase, sanitizeString, toPublicRoom, writeDatabase } from './store.js';

const PORT = Number(process.env.PORT || 4000);
const ALLOWED_ORIGIN = process.env.CLIENT_ORIGIN || '*';

const app = express();
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: '2mb' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ALLOWED_ORIGIN, methods: ['GET', 'POST', 'PATCH'] },
});

const wishRateMap = new Map();
// Map<roomId, Map<socketId, { socketId, name, x, y, z, rotY, animation }>>
const roomPlayers = new Map();

function getPlayersList(roomId) {
  const map = roomPlayers.get(roomId);
  return map ? Array.from(map.values()) : [];
}

function getOnlineCount(roomId) {
  return roomPlayers.get(roomId)?.size || 0;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'genfinder-3d-server' });
});

app.post('/api/rooms', (req, res) => {
  const { id, hostName, birthDateIso, avatarDataUrl, themeId, birthdayMessage, cakeConfig, hostToken } =
    req.body || {};

  const cleanId = sanitizeString(id, 60).replace(/[^a-z0-9-]/gi, '');
  const cleanHost = sanitizeString(hostName, 50);

  if (!cleanId || cleanHost.length < 2 || !birthDateIso || !hostToken) {
    return res.status(400).json({ error: 'Invalid room creation payload.' });
  }

  const db = readDatabase();
  const roomRecord = {
    id: cleanId,
    hostName: cleanHost,
    birthDateIso: sanitizeString(birthDateIso, 20),
    avatarDataUrl: typeof avatarDataUrl === 'string' && avatarDataUrl.startsWith('data:image/') ? avatarDataUrl : null,
    themeId: sanitizeString(themeId || 'galaxy-world', 40),
    birthdayMessage: sanitizeString(birthdayMessage || `Happy Birthday, ${cleanHost}!`, 220),
    cakeConfig: cakeConfig || {},
    hostToken: String(hostToken),
    wishes: [],
    createdAt: new Date().toISOString(),
  };

  db.rooms[cleanId] = roomRecord;
  writeDatabase(db);

  return res.status(201).json({ room: toPublicRoom(roomRecord) });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const db = readDatabase();
  const room = db.rooms[req.params.roomId];
  if (!room) {
    return res.status(404).json({ error: 'Birthday room not found.' });
  }
  return res.json({ room: toPublicRoom(room), onlineCount: getOnlineCount(room.id) });
});

app.patch('/api/rooms/:roomId', (req, res) => {
  const db = readDatabase();
  const room = db.rooms[req.params.roomId];
  if (!room) {
    return res.status(404).json({ error: 'Birthday room not found.' });
  }

  const token = req.headers['x-host-token'];
  if (!token || token !== room.hostToken) {
    return res.status(403).json({ error: 'Forbidden: Only the room host can modify settings.' });
  }

  const { themeId, birthdayMessage, cakeConfig } = req.body || {};
  if (themeId) room.themeId = sanitizeString(themeId, 40);
  if (birthdayMessage !== undefined) room.birthdayMessage = sanitizeString(birthdayMessage, 220);
  if (cakeConfig && typeof cakeConfig === 'object') {
    room.cakeConfig = {
      ...room.cakeConfig,
      design: sanitizeString(cakeConfig.design || room.cakeConfig.design, 30),
      cakeColor: sanitizeString(cakeConfig.cakeColor || room.cakeConfig.cakeColor, 20),
      ribbonColor: sanitizeString(cakeConfig.ribbonColor || room.cakeConfig.ribbonColor, 20),
      decorationColor: sanitizeString(cakeConfig.decorationColor || room.cakeConfig.decorationColor, 20),
      candleCount: Math.max(1, Math.min(12, Number(cakeConfig.candleCount) || 6)),
    };
  }

  db.rooms[room.id] = room;
  writeDatabase(db);

  const publicRoom = toPublicRoom(room);
  io.to(room.id).emit('room-updated', publicRoom);
  return res.json({ room: publicRoom });
});

app.post('/api/rooms/:roomId/wishes', (req, res) => {
  const db = readDatabase();
  const room = db.rooms[req.params.roomId];
  if (!room) {
    return res.status(404).json({ error: 'Birthday room not found.' });
  }

  const rateKey = `${req.ip}:${room.id}`;
  const lastTime = wishRateMap.get(rateKey) || 0;
  if (Date.now() - lastTime < 4000) {
    return res.status(429).json({ error: 'Too many wishes sent too quickly. Please wait a moment.' });
  }

  const guestName = sanitizeString(req.body?.guestName, 45);
  const message = sanitizeString(req.body?.message, 240);

  if (guestName.length < 2) {
    return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
  }
  if (message.length < 3) {
    return res.status(400).json({ error: 'Please write a birthday wish (at least 3 characters).' });
  }

  const duplicate = (room.wishes || []).some(
    (w) =>
      w.guestName.toLowerCase() === guestName.toLowerCase() &&
      w.message.toLowerCase() === message.toLowerCase()
  );
  if (duplicate) {
    return res.status(409).json({ error: 'Duplicate wish already posted.' });
  }

  const wish = {
    id: `wish-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    guestName,
    message,
    createdAt: new Date().toISOString(),
  };

  room.wishes = [wish, ...(room.wishes || [])].slice(0, 60);
  db.rooms[room.id] = room;
  writeDatabase(db);
  wishRateMap.set(rateKey, Date.now());

  const publicRoom = toPublicRoom(room);
  io.to(room.id).emit('wish-added', { wish, room: publicRoom });
  return res.status(201).json({ wish, room: publicRoom });
});

io.on('connection', (socket) => {
  socket.on('join-room', ({ roomId, guestName }) => {
    if (!roomId) return;
    socket.join(roomId);
    socket.data.roomId = roomId;

    if (!roomPlayers.has(roomId)) {
      roomPlayers.set(roomId, new Map());
    }

    const playerState = {
      socketId: socket.id,
      name: sanitizeString(guestName, 40) || 'Guest',
      x: 0,
      y: 0,
      z: 5.5,
      rotY: Math.PI,
      animation: 'Idle',
    };
    roomPlayers.get(roomId).set(socket.id, playerState);

    const others = getPlayersList(roomId).filter((p) => p.socketId !== socket.id);
    socket.emit('room-players', others);
    socket.to(roomId).emit('player-joined', playerState);
    io.to(roomId).emit('presence-updated', { onlineCount: getOnlineCount(roomId) });
  });

  socket.on('player-move', ({ roomId, x, y, z, rotY, animation }) => {
    if (!roomId || !roomPlayers.has(roomId)) return;
    const player = roomPlayers.get(roomId).get(socket.id);
    if (!player) return;

    player.x = Math.max(-14, Math.min(14, Number(x) || 0));
    player.y = Math.max(0, Math.min(4, Number(y) || 0));
    player.z = Math.max(-11, Math.min(11, Number(z) || 0));
    player.rotY = Number(rotY) || 0;
    player.animation = sanitizeString(animation || 'Idle', 20);

    socket.to(roomId).emit('player-moved', player);
  });

  socket.on('trigger-celebrate', ({ roomId, actorName }) => {
    if (!roomId) return;
    io.to(roomId).emit('celebrate-triggered', {
      actorName: sanitizeString(actorName, 40) || 'Someone',
    });
  });

  socket.on('cake-action', ({ roomId, candlesLit, cutActive }) => {
    if (!roomId) return;
    socket.to(roomId).emit('cake-action-synced', {
      candlesLit: Boolean(candlesLit),
      cutActive: Boolean(cutActive),
    });
  });

  socket.on('disconnect', () => {
    const roomId = socket.data?.roomId;
    if (roomId && roomPlayers.has(roomId)) {
      roomPlayers.get(roomId).delete(socket.id);
      socket.to(roomId).emit('player-left', { socketId: socket.id });
      io.to(roomId).emit('presence-updated', { onlineCount: getOnlineCount(roomId) });
    }
  });
});

server.listen(PORT, () => {
  console.log(`GenFinder 3D server listening on http://localhost:${PORT}`);
});
