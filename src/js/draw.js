'use strict';

(() => {
  const { peerColor, initials } = TGW;

  const W = 1080;
  const H = 1920;
  const M = 90;
  const DISPLAY = "Unbounded, 'Arial Black', sans-serif";
  const BODY = "Manrope, 'Segoe UI', system-ui, sans-serif";
  const font = (size, weight = 500, family = BODY) => `${weight} ${size}px ${family}`;
  const THEMES = {
    sky: { bg: '#0e1621', ink: '#6ec6ff', blobs: ['#1c5bd6', '#2aabee', '#5fd0ff', '#b8ecff'] },
    premium: { bg: '#130f20', ink: '#d0b3ff', blobs: ['#6b93ff', '#976fff', '#e46ace', '#ff8b5c'] },
    stars: { bg: '#15110a', ink: '#ffd54f', blobs: ['#ff8a00', '#ffb800', '#ffe27a', '#2aabee'] },
    violet: { bg: '#110f1d', ink: '#aaa6ff', blobs: ['#665fff', '#82b1ff', '#d669ed', '#2aabee'] },
    mint: { bg: '#0c1614', ink: '#8ff0a8', blobs: ['#1a9e8f', '#54cb68', '#a0de7e', '#2aabee'] },
    ice: { bg: '#0b151a', ink: '#7ff0e2', blobs: ['#2a9ef1', '#28c9b7', '#53edd6', '#665fff'] },
    coral: { bg: '#170f12', ink: '#ffa48f', blobs: ['#ff516a', '#ff885e', '#ffcd6a', '#d669ed'] },
  };

  let grain = null;

  function grainTexture() {
    if (grain) return grain;
    const size = 360;
    grain = document.createElement('canvas');
    grain.width = size;
    grain.height = size;
    const g = grain.getContext('2d');
    const image = g.createImageData(size, size);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = Math.random() * 255;
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = 22;
    }

    g.putImageData(image, 0, 0);
    return grain;
  }

  function alpha(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  class Painter {
    constructor(ctx, assets, theme, { anonymous = false } = {}) {
      this.ctx = ctx;
      this.assets = assets;
      this.theme = theme;
      this.anonymous = anonymous;
    }

    get ink() { return this.theme.ink; }
    soft(a = 0.7) { return alpha(this.theme.ink, a); }
    background(blobs = [[60, 160, 1, -0.4], [1040, 1800, 1.1, 0.3]]) {
      const { ctx, theme } = this;
      const { width, height } = ctx.canvas;
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, width, height);
      for (const [x, y, scale, rotation] of blobs) this.blob(x, y, scale, rotation);
      ctx.save();
      ctx.fillStyle = ctx.createPattern(grainTexture(), 'repeat');
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    blob(x, y, scale, rotation) {
      const { ctx, theme } = this;
      const [outer, ring, inner, core] = theme.blobs;
      const layers = [
        [outer, 520, 0.0, 0.55],
        [ring, 400, 0.15, 0.8],
        [inner, 290, 0.1, 0.85],
        [core, 150, 0.0, 0.9],
      ];

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.scale(scale * 1.25, scale * 0.62);
      for (const [color, radius, start, strength] of layers) {
        const gradient = ctx.createRadialGradient(0, 0, radius * start, 0, 0, radius);
        gradient.addColorStop(0, alpha(color, strength));
        gradient.addColorStop(0.55, alpha(color, strength * 0.55));
        gradient.addColorStop(1, alpha(color, 0));
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    text(value, x, y, { size = 44, weight = 500, color = this.ink, align = 'center', maxWidth, display = false, glow = false, secret = false } = {}) {
      if (secret && this.anonymous) return this.blurredText(String(value), x, y, { size, weight, color, align, maxWidth, display });
      const { ctx } = this;
      ctx.save();
      ctx.font = font(size, weight, display ? DISPLAY : BODY);
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = 'alphabetic';
      if (glow) {
        ctx.shadowColor = alpha(this.theme.ink, 0.55);
        ctx.shadowBlur = size * 0.35;
      }

      const fitted = maxWidth ? this.ellipsize(String(value), maxWidth) : String(value);
      ctx.fillText(fitted, x, y);
      const width = ctx.measureText(fitted).width;
      ctx.restore();
      return width;
    }

    blurredText(value, x, y, { size, weight, color, align, maxWidth, display }) {
      const { ctx } = this;
      ctx.font = font(size, weight, display ? DISPLAY : BODY);
      const fitted = maxWidth ? this.ellipsize(value, maxWidth) : value;
      const width = ctx.measureText(fitted).width;
      const pad = Math.ceil(size * 0.8);
      const ascent = size * 1.0;
      const scratch = document.createElement('canvas');
      scratch.width = Math.ceil(width + pad * 2);
      scratch.height = Math.ceil(size * 1.4 + pad * 2);
      const s = scratch.getContext('2d');
      s.font = ctx.font;
      s.fillStyle = color;
      s.textBaseline = 'alphabetic';
      s.fillText(fitted, pad, pad + ascent);
      const blurred = blur(scratch, Math.max(8, size * 0.32));
      const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
      ctx.drawImage(blurred, left - pad, y - ascent - pad);
      ctx.drawImage(blurred, left - pad, y - ascent - pad);
      return width;
    }

    measure(value, size, weight = 500, display = false) {
      this.ctx.font = font(size, weight, display ? DISPLAY : BODY);
      return this.ctx.measureText(String(value)).width;
    }

    fitSize(value, size, weight, maxWidth, { display = false, min = 28 } = {}) {
      let s = size;
      while (s > min && this.measure(value, s, weight, display) > maxWidth) s -= 4;
      return s;
    }

    ellipsize(value, maxWidth) {
      const { ctx } = this;
      if (ctx.measureText(value).width <= maxWidth) return value;
      let cut = value;
      while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
      return `${cut.trimEnd()}…`;
    }

    paragraph(value, y, { size = 44, weight = 500, color = this.ink, maxWidth = W - 2 * M, lineHeight = 1.3, maxLines = 4 } = {}) {
      const { ctx } = this;
      ctx.font = font(size, weight);
      const lines = [];
      let line = '';
      for (const word of String(value).split(/\s+/).filter(Boolean)) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = next;
        }
      }

      if (line) lines.push(line);
      lines.slice(0, maxLines).forEach((l, i) => this.text(l, W / 2, y + i * size * lineHeight, { size, weight, color }));
      return y + Math.min(lines.length, maxLines) * size * lineHeight;
    }

    rect(x, y, w, h, radius, color) {
      const { ctx } = this;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.fillStyle = color;
      ctx.fill();
    }

    emoji(glyph, x, y, size) {
      const image = this.assets.emoji.get(glyph);
      if (image) this.ctx.drawImage(image, x, y, size, size);
      else this.text(glyph, x + size / 2, y + size * 0.85, { size: size * 0.85 });
    }

    avatar({ cx, cy, size, image, name, id, ring = false, secret = false }) {
      const { ctx } = this;
      const r = size / 2;
      if (ring) {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
        ctx.strokeStyle = this.ink;
        ctx.lineWidth = 6;
        ctx.stroke();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const photo = image || (secret && !this.anonymous ? this.assets.peers?.get(String(id)) : null);
      if (photo) {
        const scale = Math.max(size / photo.width, size / photo.height);
        const sw = size / scale;
        const sh = size / scale;
        ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, cx - r, cy - r, size, size);
      } else {
        const [from, to] = peerColor(id);
        const gradient = ctx.createLinearGradient(0, cy - r, 0, cy + r);
        gradient.addColorStop(0, from);
        gradient.addColorStop(1, to);
        ctx.fillStyle = gradient;
        ctx.fillRect(cx - r, cy - r, size, size);
        this.text(initials(name), cx, cy + size * 0.15, { size: size * 0.4, weight: 700, color: '#fff', secret });
      }

      ctx.restore();
    }

    site(address) {
      this.text(address, W / 2, H - 30, { size: 28, weight: 600, color: this.soft(0.55) });
    }

    tag(owner, year) {
      const label = `${owner.username ? `@${owner.username}` : owner.name} · ${year}`;
      const width = Math.min(W - 2 * M, 64 + 20 + this.measure(label, 32, 600) + 44);
      const x = (W - width) / 2;
      this.rect(x, 110, width, 88, 44, 'rgba(255, 255, 255, 0.1)');
      this.avatar({ cx: x + 12 + 32, cy: 154, size: 64, image: this.assets.avatar, name: owner.name, id: owner.userId });
      this.text(label, x + 12 + 64 + 20, 165, { size: 32, weight: 600, color: '#ffffff', align: 'left', maxWidth: width - 120 });
    }
  }

  function blur(source, radius) {
    const out = document.createElement('canvas');
    out.width = source.width;
    out.height = source.height;
    const o = out.getContext('2d');
    if (typeof o.filter === 'string') {
      o.filter = `blur(${radius}px)`;
      o.drawImage(source, 0, 0);
      return out;
    }

    const factor = Math.max(4, Math.round(radius / 2));
    const small = document.createElement('canvas');
    small.width = Math.max(1, Math.round(source.width / factor));
    small.height = Math.max(1, Math.round(source.height / factor));
    const sm = small.getContext('2d');
    sm.imageSmoothingQuality = 'high';
    sm.drawImage(source, 0, 0, small.width, small.height);
    o.imageSmoothingQuality = 'high';
    o.drawImage(small, 0, 0, out.width, out.height);
    return out;
  }

  async function loadFonts() {
    const samples = [
      [font(100, 800, DISPLAY)], [font(100, 600, DISPLAY)],
      [font(40, 500)], [font(40, 600)], [font(40, 700)], [font(40, 800)],
    ];

    await Promise.all(samples.map(([f]) => document.fonts.load(f, 'Aa09#Яя')));
  }

  TGW.draw = { W, H, M, THEMES, Painter, loadFonts };
})();
