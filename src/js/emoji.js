'use strict';

(() => {
  const BASE = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/';
  const cache = new Map();

  function candidates(glyph) {
    const points = [...glyph].map((ch) => ch.codePointAt(0).toString(16));
    const bare = points.filter((p) => p !== 'fe0f');
    return [...new Set([points.join('-'), bare.join('-')])].map((name) => `${BASE}${name}.png`);
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function loadEmoji(glyph) {
    if (!cache.has(glyph)) {
      cache.set(glyph, (async () => {
        for (const src of candidates(glyph)) {
          const img = await loadImage(src);
          if (img) return img;
        }

        return null;
      })());
    }

    return cache.get(glyph);
  }

  TGW.emoji = { loadEmoji };
})();
