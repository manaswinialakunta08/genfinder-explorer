import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const ROOMS_FILE = path.join(DATA_DIR, 'rooms.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ROOMS_FILE)) {
    fs.writeFileSync(ROOMS_FILE, JSON.stringify({ rooms: {} }, null, 2), 'utf8');
  }
}

export function readDatabase() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(ROOMS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && parsed.rooms ? parsed : { rooms: {} };
  } catch {
    return { rooms: {} };
  }
}

export function writeDatabase(db) {
  ensureDataFile();
  fs.writeFileSync(ROOMS_FILE, JSON.stringify(db, null, 2), 'utf8');
}

export function sanitizeString(value, maxLen = 240) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function toPublicRoom(room) {
  if (!room) return null;
  const { hostToken, ...publicFields } = room;
  return publicFields;
}
