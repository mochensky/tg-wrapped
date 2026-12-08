'use strict';

window.TGW = window.TGW || {};

(() => {
  function h(tag, props, ...children) {
    const el = tag.startsWith('svg:')
      ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4))
      : document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === 'class') el.setAttribute('class', value);
      else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
      else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? '' : value);
    }
    append(el, children);
    return el;
  }

  function append(el, children) {
    for (const child of children.flat(Infinity)) {
      if (child == null || child === false) continue;
      el.append(child instanceof Node ? child : String(child));
    }
  }

  const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 0));

  function topEntries(map, limit) {
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
  }

  function increment(map, key, by = 1) {
    map.set(key, (map.get(key) || 0) + by);
  }

  function median(values) {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  const PEER_COLORS = [
    ['#ff885e', '#ff516a'], ['#ffcd6a', '#ffa85c'], ['#82b1ff', '#665fff'], ['#a0de7e', '#54cb68'],
    ['#53edd6', '#28c9b7'], ['#72d5fd', '#2a9ef1'], ['#e0a2f3', '#d669ed'],
  ];
  const peerColor = (id) => PEER_COLORS[Math.abs(Number(id) || 0) % 7];

  function initials(name) {
    const words = String(name || '?').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '?';
    return (words[0][0] + (words[1]?.[0] || '')).toUpperCase();
  }

  Object.assign(TGW, { h, peerColor, initials, nextFrame, topEntries, increment, median });
})();
