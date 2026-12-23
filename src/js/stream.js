'use strict';

(() => {
  const { messageText } = TGW.text;

  const CHUNK = 16 * 1024 * 1024;
  const BATCH = 4 * 1024 * 1024;
  const KEY = [...'messages'].map((ch) => ch.charCodeAt(0));
  const QUOTE = 0x22;
  const BACKSLASH = 0x5c;
  const COMMA = 0x2c;
  const COLON = 0x3a;
  const ARRAY_OPEN = 0x5b;
  const ARRAY_CLOSE = 0x5d;
  const OBJECT_OPEN = 0x7b;
  const OBJECT_CLOSE = 0x7d;

  const KEPT_FIELDS = ['type', 'date', 'date_unixtime', 'from', 'from_id', 'actor_id', 'action', 'edited', 'forwarded_from',
    'media_type', 'duration_seconds', 'discard_reason', 'sticker_emoji', 'photo', 'file', 'reactions'];

  function slim(message) {
    const kept = {};
    for (const field of KEPT_FIELDS) if (message[field] !== undefined) kept[field] = message[field];
    const entities = message.text_entities;
    if (Array.isArray(entities) && entities.some((entity) => entity?.type === 'custom_emoji')) kept.text_entities = entities;
    else kept.text = messageText(message);
    return kept;
  }

  async function parseLargeJson(file, onProgress = () => {}) {
    const lists = [];
    const outerDecoder = new TextDecoder();
    const listDecoder = new TextDecoder();
    let outer = '';
    let pending = '';
    let pendingBytes = 0;
    let list = null;
    let depth = 0;
    let inString = false;
    let escaped = false;
    let matched = -1;
    let afterKey = false;

    const flush = () => {
      for (const message of JSON.parse(`[${pending}]`)) list.push(slim(message));
      pending = '';
      pendingBytes = 0;
    };

    for (let offset = 0; offset < file.size; offset += CHUNK) {
      onProgress(offset / file.size);
      const bytes = new Uint8Array(await file.slice(offset, offset + CHUNK).arrayBuffer());
      let start = 0;
      const take = (end) => {
        const part = bytes.subarray(start, end);
        if (list) {
          pending += listDecoder.decode(part, { stream: true });
          pendingBytes += part.length;
        } else {
          outer += outerDecoder.decode(part, { stream: true });
        }
      };

      for (let i = 0; i < bytes.length; i++) {
        const byte = bytes[i];
        if (inString) {
          if (escaped) {
            escaped = false;
            matched = -1;
          } else if (byte === BACKSLASH) {
            escaped = true;
          } else if (byte === QUOTE) {
            inString = false;
            afterKey = matched === KEY.length;
          } else if (matched >= 0) {
            matched = byte === KEY[matched] ? matched + 1 : -1;
          }

          continue;
        }

        if (byte <= 0x20 || byte === COLON) continue;
        if (byte === QUOTE) {
          inString = true;
          matched = list ? -1 : 0;
        } else if (!list) {
          if (byte === ARRAY_OPEN && afterKey) {
            take(i);
            outer += String(lists.length);
            list = [];
            lists.push(list);
            depth = 0;
            start = i + 1;
          }

          afterKey = false;
        } else if (byte === OBJECT_OPEN || byte === ARRAY_OPEN) {
          depth += 1;
        } else if (byte === ARRAY_CLOSE && depth === 0) {
          take(i);
          flush();
          list = null;
          start = i + 1;
        } else if (byte === OBJECT_CLOSE || byte === ARRAY_CLOSE) {
          depth -= 1;
        } else if (byte === COMMA && depth === 0 && pendingBytes + i - start >= BATCH) {
          take(i);
          flush();
          start = i + 1;
        }
      }

      take(bytes.length);
    }

    if (list) throw new SyntaxError('Unexpected end of file');
    return JSON.parse(outer, (key, value) => (key === 'messages' && typeof value === 'number' ? lists[value] : value));
  }

  TGW.stream = { parseLargeJson };
})();
