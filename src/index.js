export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function parseHex(hex) {
  const raw = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(raw)) {
    throw new Error(`Noto'g'ri hex rang: ${hex}`);
  }
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function checkChannel(value, name) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 255) {
    throw new Error(`${name} 0 dan 255 gacha bo'lishi kerak: ${value}`);
  }
  return Math.round(n);
}

export function parseRgb(r, g, b) {
  return {
    r: checkChannel(r, 'r'),
    g: checkChannel(g, 'g'),
    b: checkChannel(b, 'b'),
  };
}

export function parseRgbString(text) {
  const m = String(text).trim().match(/^rgb\(\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)$/i);
  if (!m) throw new Error(`Noto'g'ri rgb qiymat: ${text}`);
  return parseRgb(m[1], m[2], m[3]);
}

export function parseHsl(h, s, l) {
  const hh = Number(h);
  const ss = Number(s);
  const ll = Number(l);
  if (![hh, ss, ll].every(Number.isFinite)) {
    throw new Error(`Noto'g'ri hsl qiymat: ${h}, ${s}, ${l}`);
  }
  if (ss < 0 || ss > 100 || ll < 0 || ll > 100) {
    throw new Error(`hsl s va l 0 dan 100 gacha bo'lishi kerak: ${h}, ${s}, ${l}`);
  }
  return { h: ((hh % 360) + 360) % 360, s: ss, l: ll };
}

export function parseHslString(text) {
  const m = String(text).trim().match(/^hsl\(\s*([^,]+)\s*,\s*([^%,]+)%\s*,\s*([^%,]+)%\s*\)$/i);
  if (!m) throw new Error(`Noto'g'ri hsl qiymat: ${text}`);
  return parseHsl(m[1], m[2], m[3]);
}

export function parseColor(input) {
  const text = String(input).trim();
  if (/^#/.test(text)) return parseHex(text);
  if (/^rgb\(/i.test(text)) return parseRgbString(text);
  if (/^hsl\(/i.test(text)) return parseIntHslColor(text);
  if (/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(text)) return parseHex(text);
  throw new Error(`Rang formati tushunilmadi: ${input}`);
}

function parseIntHslColor(text) {
  return hslToRgb(parseHslString(text));
}

export function rgbToHex({ r, g, b }) {
  const { r: rr, g: gg, b: bb } = parseRgb(r, g, b);
  return `#${[rr, gg, bb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function rgbToHsl({ r, g, b }) {
  const { r: rr, g: gg, b: bb } = parseRgb(r, g, b);
  const rn = rr / 255;
  const gn = gg / 255;
  const bn = bb / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }) {
  const { h: hh, s: ss, l: ll } = parseHsl(h, s, l);
  const sn = ss / 100;
  const ln = ll / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hp = hh / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let rgb;
  if (hp < 1) rgb = [c, x, 0];
  else if (hp < 2) rgb = [x, c, 0];
  else if (hp < 3) rgb = [0, c, x];
  else if (hp < 4) rgb = [0, x, c];
  else if (hp < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const m = ln - c / 2;
  const [r, g, b] = rgb.map((v) => Math.round((v + m) * 255));
  return { r, g, b };
}

export function rgbString({ r, g, b }) {
  const { r: rr, g: gg, b: bb } = parseRgb(r, g, b);
  return `rgb(${rr}, ${gg}, ${bb})`;
}

export function hslString({ h, s, l }) {
  const { h: hh, s: ss, l: ll } = parseHsl(h, s, l);
  return `hsl(${Math.round(hh)}, ${Math.round(ss)}%, ${Math.round(ll)}%)`;
}

export function relativeLuminance({ r, g, b }) {
  const { r: rr, g: gg, b: bb } = parseRgb(r, g, b);
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(rr) + 0.7152 * lin(gg) + 0.0722 * lin(bb);
}

export function contrast(a, b) {
  const la = relativeLuminance(typeof a === 'string' ? parseColor(a) : a);
  const lb = relativeLuminance(typeof b === 'string' ? parseColor(b) : b);
  const [light, dark] = la >= lb ? [la, lb] : [lb, la];
  return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
}

export function contrastLevel(ratio) {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA katta matn';
  return 'past';
}

export function formatColor(input) {
  const rgb = parseColor(input);
  const hsl = rgbToHsl(rgb);
  return {
    hex: rgbToHex(rgb),
    rgb: rgbString(rgb),
    hsl: hslString(hsl),
    channels: rgb,
    hslChannels: hsl,
    onWhite: contrast(rgb, '#ffffff'),
    onBlack: contrast(rgb, '#000000'),
  };
}
