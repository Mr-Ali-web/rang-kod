import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  contrast, contrastLevel, formatColor, hslString, hslToRgb, parseColor, parseHex,
  parseHslString, parseRgbString, relativeLuminance, rgbString, rgbToHex, rgbToHsl,
} from '../src/index.js';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));

function runCli(args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
}

test('parseHex: qisqa, to\'liq va # belgisisiz', () => {
  assert.deepEqual(parseHex('#f80'), { r: 255, g: 136, b: 0 });
  assert.deepEqual(parseHex('#FF8800'), { r: 255, g: 136, b: 0 });
  assert.deepEqual(parseHex('00ff7f'), { r: 0, g: 255, b: 127 });
});

test('parseHex: noto\'g\'ri qiymat xato beradi', () => {
  assert.throws(() => parseHex('#12345'), /Noto'g'ri hex/);
  assert.throws(() => parseHex('#gggggg'), /Noto'g'ri hex/);
});

test('parseRgbString va parseHslString', () => {
  assert.deepEqual(parseRgbString('rgb(255, 136, 0)'), { r: 255, g: 136, b: 0 });
  assert.deepEqual(parseHslString('hsl(32, 100%, 50%)'), { h: 32, s: 100, l: 50 });
  assert.throws(() => parseRgbString('rgb(300, 0, 0)'), /0 dan 255/);
  assert.throws(() => parseHslString('hsl(10, 120%, 50%)'), /0 dan 100/);
});

test('parseColor: barcha formatlarni taniydi', () => {
  assert.deepEqual(parseColor('#ff8800'), { r: 255, g: 136, b: 0 });
  assert.deepEqual(parseColor('rgb(0, 128, 255)'), { r: 0, g: 128, b: 255 });
  assert.deepEqual(parseColor('hsl(0, 100%, 50%)'), { r: 255, g: 0, b: 0 });
  assert.throws(() => parseColor('salom'), /tushunilmadi/);
});

test('rgbToHex va rgbString', () => {
  assert.equal(rgbToHex({ r: 255, g: 136, b: 0 }), '#ff8800');
  assert.equal(rgbToHex({ r: 0, g: 0, b: 0 }), '#000000');
  assert.equal(rgbString({ r: 255, g: 136, b: 0 }), 'rgb(255, 136, 0)');
});

test('rgbToHsl va hslToRgb', () => {
  assert.deepEqual(rgbToHsl({ r: 255, g: 0, b: 0 }), { h: 0, s: 100, l: 50 });
  assert.deepEqual(rgbToHsl({ r: 255, g: 255, b: 255 }), { h: 0, s: 0, l: 100 });
  assert.deepEqual(rgbToHsl({ r: 0, g: 0, b: 0 }), { h: 0, s: 0, l: 0 });
  assert.deepEqual(hslToRgb({ h: 0, s: 100, l: 50 }), { r: 255, g: 0, b: 0 });
  assert.deepEqual(hslToRgb({ h: 120, s: 100, l: 50 }), { r: 0, g: 255, b: 0 });
  assert.deepEqual(hslToRgb({ h: 240, s: 100, l: 50 }), { r: 0, g: 0, b: 255 });
  assert.equal(hslString({ h: 32, s: 100, l: 50 }), 'hsl(32, 100%, 50%)');
});

test('aylantirish dumaloq (round-trip) mos keladi', () => {
  for (const hex of ['#ff8800', '#336699', '#ab12cd', '#00ff7f']) {
    const rgb = parseHex(hex);
    const back = rgbToHex(hslToRgb(rgbToHsl(rgb)));
    const diff = Math.max(
      Math.abs(parseHex(back).r - rgb.r),
      Math.abs(parseHex(back).g - rgb.g),
      Math.abs(parseHex(back).b - rgb.b),
    );
    assert.ok(diff <= 2, `${hex} -> ${back} farq ${diff}`);
  }
});

test('relativeLuminance: oq 1, qora 0', () => {
  assert.equal(relativeLuminance({ r: 255, g: 255, b: 255 }), 1);
  assert.equal(relativeLuminance({ r: 0, g: 0, b: 0 }), 0);
});

test('contrast: qora va oq 21, bir xil rang 1', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#ffffff', '#000000'), 21);
  assert.equal(contrast('#336699', '#336699'), 1);
  assert.equal(contrast('#ff8800', '#ffffff'), 2.39);
});

test('contrastLevel chegaralari', () => {
  assert.equal(contrastLevel(7), 'AAA');
  assert.equal(contrastLevel(4.5), 'AA');
  assert.equal(contrastLevel(3), 'AA katta matn');
  assert.equal(contrastLevel(2.99), 'past');
});

test('formatColor to\'liq ma\'lumot qaytaradi', () => {
  const info = formatColor('#ff8800');
  assert.equal(info.hex, '#ff8800');
  assert.equal(info.rgb, 'rgb(255, 136, 0)');
  assert.equal(info.hsl, 'hsl(32, 100%, 50%)');
  assert.equal(info.onWhite, 2.39);
  assert.equal(info.onBlack, 8.77);
});

test('CLI: bitta rang', () => {
  const r = runCli(['#ff8800']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Hex: #ff8800/);
  assert.match(r.stdout, /RGB: rgb\(255, 136, 0\)/);
  assert.match(r.stdout, /HSL: hsl\(32, 100%, 50%\)/);
});

test('CLI: ikki rang kontrasti va --json', () => {
  const r = runCli(['#000000', '#ffffff']);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), '#000000 va #ffffff: 21:1 (AAA)');
  const j = runCli(['--json', '#000000', '#ffffff']);
  assert.deepEqual(JSON.parse(j.stdout), { a: '#000000', b: '#ffffff', contrast: 21, level: 'AAA' });
});

test('CLI: --help, --version va xato holatlari', () => {
  const h = runCli(['--help']);
  assert.equal(h.status, 0);
  assert.match(h.stdout, /rang-kod 1\.0\.0/);
  const v = runCli(['--version']);
  assert.equal(v.status, 0);
  assert.equal(v.stdout.trim(), '1.0.0');
  const bad = runCli(['salom']);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Xato:/);
  const none = runCli([]);
  assert.equal(none.status, 1);
});
