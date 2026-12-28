#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { contrast, contrastLevel, formatColor, parseColor } from './src/index.js';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

function help() {
  console.log(`rang-kod ${pkg.version} — rang kodini aylantirish va kontrast tekshirish

Foydalanish:
  rang-kod <rang>            hex, rgb va hsl ko'rinishlari hamda kontrast
  rang-kod <rang1> <rang2>   ikki rang orasidagi kontrast nisbati

Rang formati: #ff8800, #f80, ff8800, rgb(255, 136, 0), hsl(32, 100%, 50%).

Opsiyalar:
  -j, --json        natijani JSON qilib chiqarish
  -h, --help        yordam
  -v, --version     versiya

Misollar:
  rang-kod "#ff8800"
  rang-kod "#000000" "#ffffff"
  rang-kod --json "#ff8800"`);
}

function fail(message) {
  console.error(`Xato: ${message}`);
  process.exitCode = 1;
}

function main() {
  const args = process.argv.slice(2);
  let json = false;
  const positional = [];
  for (const arg of args) {
    if (arg === '-h' || arg === '--help') return help();
    if (arg === '-v' || arg === '--version') {
      console.log(pkg.version);
      return;
    }
    if (arg === '-j' || arg === '--json') json = true;
    else positional.push(arg);
  }
  if (positional.length === 0) {
    help();
    process.exitCode = 1;
    return;
  }
  try {
    if (positional.length === 1) {
      const info = formatColor(positional[0]);
      if (json) {
        console.log(JSON.stringify(info, null, 2));
      } else {
        console.log(`Hex: ${info.hex}`);
        console.log(`RGB: ${info.rgb}`);
        console.log(`HSL: ${info.hsl}`);
        console.log(`Kontrast (oq): ${info.onWhite} (${contrastLevel(info.onWhite)})`);
        console.log(`Kontrast (qora): ${info.onBlack} (${contrastLevel(info.onBlack)})`);
      }
      return;
    }
    if (positional.length === 2) {
      const [a, b] = positional.map((value) => formatColor(value));
      const ratio = contrast(a.channels, b.channels);
      const level = contrastLevel(ratio);
      if (json) {
        console.log(JSON.stringify({ a: a.hex, b: b.hex, contrast: ratio, level }, null, 2));
      } else {
        console.log(`${a.hex} va ${b.hex}: ${ratio}:1 (${level})`);
      }
      return;
    }
    fail("juda ko'p argument. Yordam uchun: rang-kod --help");
  } catch (err) {
    fail(err.message);
  }
}

main();
