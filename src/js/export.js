'use strict';

(() => {
  const { W, H } = TGW.draw;

  const FORMATS = {
    png: { type: 'image/png' },
    jpg: { type: 'image/jpeg', quality: 0.93 },
    webp: { type: 'image/webp', quality: 0.93 },
  };
  const EXTENSIONS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
  const COLLAGE_BACKGROUND = '#0b1119';

  function encode(canvas, format) {
    const { type, quality } = FORMATS[format];
    return new Promise((resolve, reject) => canvas.toBlob((blob) => {
      if (blob) resolve({ blob, extension: EXTENSIONS[blob.type] || 'png' });
      else reject(new Error('Could not encode the image'));
    }, type, quality));
  }

  function resized(source, width) {
    if (width === W) return source;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = Math.round((width * H) / W);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function collage(sources, width) {
    const columns = sources.length <= 4 ? sources.length : Math.ceil(Math.sqrt(sources.length * 1.5));
    const rows = Math.ceil(sources.length / columns);
    const cardWidth = Math.round(width / 2);
    const cardHeight = Math.round((cardWidth * H) / W);
    const gap = Math.round(cardWidth * 0.07);
    const canvas = document.createElement('canvas');
    canvas.width = columns * (cardWidth + gap) + gap;
    canvas.height = rows * (cardHeight + gap) + gap;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = COLLAGE_BACKGROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    sources.forEach((source, i) => {
      const row = Math.floor(i / columns);
      const inRow = Math.min(columns, sources.length - row * columns);
      const left = (canvas.width - inRow * cardWidth - (inRow - 1) * gap) / 2;
      const x = left + (i % columns) * (cardWidth + gap);
      const y = gap + row * (cardHeight + gap);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, cardWidth, cardHeight, cardWidth * 0.06);
      ctx.clip();
      ctx.drawImage(source, x, y, cardWidth, cardHeight);
      ctx.restore();
    });
    return canvas;
  }

  const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  async function zip(files, date = new Date()) {
    const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const parts = [];
    const directory = [];
    let offset = 0;
    let directorySize = 0;
    for (const { name, blob } of files) {
      const nameBytes = new TextEncoder().encode(name);
      const data = new Uint8Array(await blob.arrayBuffer());
      const common = new DataView(new ArrayBuffer(26));
      common.setUint16(0, 20, true);
      common.setUint16(2, 0x0800, true);
      common.setUint16(6, time, true);
      common.setUint16(8, day, true);
      common.setUint32(10, crc32(data), true);
      common.setUint32(14, data.length, true);
      common.setUint32(18, data.length, true);
      common.setUint16(22, nameBytes.length, true);
      parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), common, nameBytes, data);

      const tail = new DataView(new ArrayBuffer(14));
      tail.setUint32(10, offset, true);
      directory.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), common, tail, nameBytes);
      offset += 30 + nameBytes.length + data.length;
      directorySize += 46 + nameBytes.length;
    }

    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...directory, end], { type: 'application/zip' });
  }

  function download(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  async function save(slides, { mode, format, width, year }, onProgress = () => {}) {
    const base = `telegram-${year}`;
    if (mode === 'collage') {
      const { blob, extension } = await encode(collage(slides.map((slide) => slide.canvas), width), format);
      download(blob, `${base}-collage.${extension}`);
      return;
    }

    const files = [];
    for (const [index, slide] of slides.entries()) {
      onProgress(index + 1, slides.length);
      const { blob, extension } = await encode(resized(slide.canvas, width), format);
      const name = `${base}-${String(slide.number).padStart(2, '0')}.${extension}`;
      if (mode === 'zip') {
        files.push({ name, blob });
      } else {
        download(blob, name);
        if (index < slides.length - 1) await new Promise((resolve) => setTimeout(resolve, 350));
      }
    }

    if (mode === 'zip') download(await zip(files), `${base}.zip`);
  }

  TGW.exporter = { save, zip, collage, encode, resized };
})();
