# rang-kod

Rang kodlarini bir-biriga aylantiradigan va ikki rang orasidagi WCAG kontrast nisbatini hisoblaydigan kichik vosita: CLI, kutubxona va brauzer sahifasi.

- **Kimga:** veb-dizaynerlar, frontend dasturchilar va rang kodlarini tez tekshirmoqchi bo'lgan har kimga.
- **Nima qiladi:** `#ff8800`, `rgb(255, 136, 0)` va `hsl(32, 100%, 50%)` formatlarini o'zaro aylantiradi; ikki rang kontrastini `AAA`, `AA`, `AA katta matn` yoki `past` deb baholaydi.
- **Bog'liqliklar:** yo'q. Faqat Node.js 18+ kerak.

## O'rnatish va ishga tushirish

Reponi klonlab, papkaga kiring (npm o'rnatish shart emas):

```bash
git clone https://github.com/Mr-Ali-web/rang-kod.git
cd rang-kod
npm test
```

Brauzer sahifasini ko'rish uchun:

```bash
npm start
# http://localhost:4173
```

Portni o'zgartirish: `PORT=3000 npm start`.

## CLI

```bash
node cli.js "#ff8800"
```

Chiqish:

```text
Hex: #ff8800
RGB: rgb(255, 136, 0)
HSL: hsl(32, 100%, 50%)
Kontrast (oq): 2.39 (past)
Kontrast (qora): 8.77 (AAA)
```

Ikki rang kontrasti:

```bash
node cli.js "#000000" "#ffffff"
```

Chiqish:

```text
#000000 va #ffffff: 21:1 (AAA)
```

JSON chiqishi:

```bash
node cli.js --json "#ff8800"
```

```json
{
  "hex": "#ff8800",
  "rgb": "rgb(255, 136, 0)",
  "hsl": "hsl(32, 100%, 50%)",
  "channels": {
    "r": 255,
    "g": 136,
    "b": 0
  },
  "hslChannels": {
    "h": 32,
    "s": 100,
    "l": 50
  },
  "onWhite": 2.39,
  "onBlack": 8.77
}
```

### Opsiyalar

| Opsiya | Ma'nosi |
| --- | --- |
| `-j`, `--json` | Natijani JSON ko'rinishida chiqaradi |
| `-h`, `--help` | Yordam matnini ko'rsatadi |
| `-v`, `--version` | Versiyani chiqaradi |

### Qabul qilinadigan rang formatlari

| Format | Misol |
| --- | --- |
| Qisqa hex | `#f80` |
| To'liq hex (`#` bilan yoki `#`siz) | `#ff8800`, `ff8800` |
| RGB | `rgb(255, 136, 0)` |
| HSL | `hsl(32, 100%, 50%)` |

Noto'g'ri format yoki oraliqdan tashqari qiymat `Xato: ...` xabari va 1 chiqish kodi bilan tugaydi.

## Kutubxona

```js
import { formatColor, contrast, contrastLevel } from './src/index.js';

const info = formatColor('rgb(255, 136, 0)');
console.log(info.hex, '|', info.hsl, '|', info.onBlack);
// #ff8800 | hsl(32, 100%, 50%) | 8.77

const n = contrast('#1d4ed8', '#ffffff');
console.log(n, contrastLevel(n));
// 6.7 AA
```

Asosiy eksportlar:

| Funksiya | Qaytaradi |
| --- | --- |
| `parseColor(text)` | `{ r, g, b }` (0–255) |
| `parseHex(hex)`, `parseRgbString(text)`, `parseHslString(text)` | `{ r, g, b }` yoki `{ h, s, l }` |
| `rgbToHex({ r, g, b })` | `#rrggbb` |
| `rgbToHsl({ r, g, b })`, `hslToRgb({ h, s, l })` | mos ravishda `{ h, s, l }` va `{ r, g, b }` |
| `rgbString(...)`, `hslString(...)` | `rgb(r, g, b)`, `hsl(h, s%, l%)` |
| `relativeLuminance({ r, g, b })` | 0–1 orasidagi yorqinlik |
| `contrast(a, b)` | 2 xonagacha yaxlitlangan nisbat (1–21) |
| `contrastLevel(ratio)` | `AAA` (≥ 7), `AA` (≥ 4.5), `AA katta matn` (≥ 3), aks holda `past` |
| `formatColor(text)` | `{ hex, rgb, hsl, channels, hslChannels, onWhite, onBlack }` |

## Kontrast chegaralari

| Nisbat | Baho | Ma'nosi |
| --- | --- | --- |
| 7 va yuqori | `AAA` | Oddiy va katta matn uchun eng yuqori daraja |
| 4.5 va yuqori | `AA` | Oddiy matn uchun WCAG AA |
| 3 va yuqori | `AA katta matn` | Faqat katta matn uchun AA |
| 3 dan past | `past` | WCAG talabiga yetmaydi |

## Brauzer sahifasi

`npm start` qilib `http://localhost:4173` ni oching:

1. **Rangni aylantirish** — kodni yozing yoki rang tanlagichdan foydalaning; hex, rgb, hsl va oq/qora bilan kontrast chiqadi.
2. **Ikki rang kontrasti** — matn va fon ranglarini kiriting; nisbat, baho va jonli namuna ko'rinadi.

Sahifa `index.html` va `src/index.js` dan iborat; `server.js` ularni `PORT` (standart 4173) portida uzatadi.

## Testlar

```bash
npm test
```

14 ta test: formatlarni tahlil qilish, aylantirishlar, dumaloq aylantirish, yorqinlik, kontrast, WCAG darajalari va CLI.

## Litsenziya

MIT
