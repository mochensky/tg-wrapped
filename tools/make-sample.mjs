import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1];
};

const outDir = option('--out') || 'sample';
const avatar = option('--avatar');
const username = option('--username') || 'demo';

const ME = 1000001;
let seed = 42;
const random = () => ((seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
const pick = (list) => list[Math.floor(random() * list.length)];
const chance = (p) => random() < p;

const PHRASES = [
  'deadline moved again', 'coffee?', 'omg that is insane', 'on my way', 'send me the file please',
  'the cat broke a mug again 😂', 'gym tonight?', 'LET’S GOOO', 'who is in for pizza?', 'sleeping now 😴',
  'deadline is tomorrow and I am dying', 'the project is on fire 🔥', 'love it ❤️', 'hahaha', 'lmao no way',
  'did you see the new episode?', 'call me when you are free', 'coffee first, deadline later', 'that playlist slaps',
  'pizza or sushi?', 'I am outside', 'good night ❤️', 'brb', 'okay okay you win 😂', 'deadline survived 🎉',
];
const LINKS = ['check this out https://example.com/video', 'look https://example.com/post'];
const STICKERS = ['😂', '👍', '❤️', '🥲', '🔥', '😎'];
const REACTIONS = ['❤', '👍', '🔥', '😁', '🤯'];

const pad = (n) => String(n).padStart(2, '0');
const localIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

let nextId = 1;

function base(date, fromId, fromName, extra = {}) {
  return {
    id: nextId++,
    type: 'message',
    date: localIso(date),
    date_unixtime: String(Math.floor(date / 1000)),
    from: fromName,
    from_id: `user${fromId}`,
    text: '',
    text_entities: [],
    ...extra,
  };
}

function textMessage(date, fromId, fromName) {
  const phrase = chance(0.04) ? pick(LINKS) : pick(PHRASES);
  const entities = [{ type: 'plain', text: phrase }];
  if (chance(0.1)) entities.push({ type: 'custom_emoji', text: pick(STICKERS), document_id: '' });
  const extra = { text: phrase, text_entities: entities };
  if (chance(0.05)) extra.edited = localIso(date);
  if (chance(0.03)) extra.forwarded_from = 'Some Channel';
  if (chance(0.08)) {
    extra.reactions = [{
      type: 'emoji',
      count: 1,
      emoji: pick(REACTIONS),
      recent: [{ from: 'X', from_id: fromId === ME ? 'user7' : `user${ME}`, date: localIso(date) }],
    }];
  }
  return base(date, fromId, fromName, extra);
}

function randomMessage(date, fromId, fromName) {
  const roll = random();
  if (roll < 0.08) return base(date, fromId, fromName, { media_type: 'sticker', sticker_emoji: pick(STICKERS), file: '(File not included)' });
  if (roll < 0.11) return base(date, fromId, fromName, { media_type: 'voice_message', duration_seconds: 5 + Math.floor(random() * 120), file: '(File not included)' });
  if (roll < 0.12) return base(date, fromId, fromName, { media_type: 'video_message', duration_seconds: 10 + Math.floor(random() * 50), file: '(File not included)' });
  if (roll < 0.13) return base(date, fromId, fromName, { media_type: 'animation', file: '(File not included)' });
  if (roll < 0.15) return base(date, fromId, fromName, { photo: '(File not included)', width: 1280, height: 960 });
  return textMessage(date, fromId, fromName);
}

function burstStart(year) {
  const hour = chance(0.1) ? Math.floor(random() * 4) : 9 + Math.floor(random() * 15);
  return new Date(year, Math.floor(random() * 12), 1 + Math.floor(random() * 28), hour, Math.floor(random() * 60));
}

function call(t, callerIsMe, id, name) {
  const date = new Date(t);
  const seconds = chance(0.2) ? 0 : Math.floor(random() * 3600);
  return {
    id: nextId++,
    type: 'service',
    date: localIso(date),
    date_unixtime: String(Math.floor(date / 1000)),
    actor: callerIsMe ? username : name,
    actor_id: `user${callerIsMe ? ME : id}`,
    action: 'phone_call',
    duration_seconds: seconds || undefined,
    discard_reason: seconds ? 'hangup' : 'missed',
    text: '',
    text_entities: [],
  };
}

function personalChat(id, name, bursts, myShare, years) {
  const messages = [];
  for (const year of years) {
    for (let i = 0; i < bursts; i++) {
      let t = burstStart(year).getTime();
      const length = 3 + Math.floor(random() * 25);
      for (let j = 0; j < length; j++) {
        t += (5 + random() * 600) * 1000;
        const mine = random() < myShare;
        messages.push(randomMessage(new Date(t), mine ? ME : id, mine ? username : name));
      }
      if (chance(0.06)) messages.push(call(t + 60000, chance(0.5), id, name));
    }
  }
  messages.sort((a, b) => Number(a.date_unixtime) - Number(b.date_unixtime));
  return { name, type: 'personal_chat', id, messages };
}

function groupChat(id, name, count, year) {
  const members = [[ME, username], [11, 'Olivia'], [12, 'Dan'], [13, 'Chris']];
  const messages = Array.from({ length: count }, () => {
    const [who, whoName] = pick(members);
    return randomMessage(burstStart(year), who, whoName);
  });
  messages.sort((a, b) => Number(a.date_unixtime) - Number(b.date_unixtime));
  return { name, type: 'private_supergroup', id, messages };
}

const chats = [
  personalChat(2, 'Alex Morgan', 260, 0.52, [2025, 2026]),
  personalChat(3, 'Mom', 120, 0.4, [2025, 2026]),
  personalChat(4, 'Sam Carter', 90, 0.6, [2025, 2026]),
  personalChat(5, 'Lisa', 60, 0.45, [2026]),
  personalChat(6, 'Work — Mike', 70, 0.5, [2025, 2026]),
  personalChat(7, 'Grandma', 15, 0.3, [2026]),
  personalChat(8, 'Courier', 4, 0.5, [2026]),
  groupChat(100, 'Uni friends', 1500, 2026),
  groupChat(101, 'Family', 900, 2026),
  groupChat(102, 'Weekend trip', 400, 2026),
  {
    name: null,
    type: 'saved_messages',
    id: ME,
    messages: Array.from({ length: 80 }, (_, i) => textMessage(new Date(2026, i % 12, 1 + (i % 27), 12), ME, username)),
  },
];

const photoName = avatar ? 'photo_1@01-01-2026_12-00-00.jpg' : 'photo_1@01-01-2026_12-00-00.png';

const exportData = {
  about: 'Here is the data you requested.',
  personal_information: { user_id: ME, first_name: username, last_name: '', phone_number: '', username: `@${username}`, bio: '' },
  profile_pictures: [{ date: '2026-01-01T12:00:00', photo: `profile_pictures/${photoName}` }],
  contacts: { about: '', list: [] },
  chats: { about: '', list: chats },
};

mkdirSync(join(outDir, 'profile_pictures'), { recursive: true });
mkdirSync(join(outDir, 'lists'), { recursive: true });

writeFileSync(join(outDir, 'result.json'), JSON.stringify(exportData, null, 1));
writeFileSync(join(outDir, 'lists', 'other_data.json'), JSON.stringify({
  installed_stickers: Array.from({ length: 17 }, (_, i) => ({ url: `https://t.me/addstickers/demo${i}` })),
  created_stickers: Array.from({ length: 3 }, (_, i) => ({ url: `https://t.me/addstickers/mine${i}` })),
}, null, 1));

const photoPath = join(outDir, 'profile_pictures', photoName);
if (avatar) copyFileSync(avatar, photoPath);
else writeFileSync(photoPath, gradientPng(256));

console.log(`wrote ${outDir}: ${chats.reduce((n, c) => n + c.messages.length, 0)} messages`);

function gradientPng(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const i = y * (size * 3 + 1) + 1 + x * 3;
      raw[i] = 255 - y / 2;
      raw[i + 1] = 120 + x / 3;
      raw[i + 2] = 90 + y / 2;
    }
  }
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc;
}
