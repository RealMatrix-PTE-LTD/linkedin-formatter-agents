// Unicode character mappings for LinkedIn text formatting
// LinkedIn supports Unicode characters that render as bold, italic, etc.
// These are Mathematical Alphanumeric Symbols (U+1D400–U+1D7FF) and others.

const LATIN_LOWER = "abcdefghijklmnopqrstuvwxyz";
const LATIN_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

function buildMap(
  lower: string[],
  upper: string[],
  digits?: string[]
): Map<string, string> {
  const map = new Map<string, string>();
  for (let i = 0; i < 26; i++) {
    map.set(LATIN_LOWER[i], lower[i]);
    map.set(LATIN_UPPER[i], upper[i]);
  }
  if (digits) {
    for (let i = 0; i < 10; i++) {
      map.set(DIGITS[i], digits[i]);
    }
  }
  return map;
}

// Bold: U+1D400-U+1D419 (upper), U+1D41A-U+1D433 (lower), U+1D7CE-U+1D7D7 (digits)
const boldLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d41a + i)
);
const boldUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d400 + i)
);
const boldDigits = Array.from({ length: 10 }, (_, i) =>
  String.fromCodePoint(0x1d7ce + i)
);

// Italic: U+1D434-U+1D44D (upper), U+1D44E-U+1D467 (lower)
// Exception: h -> ℎ (U+210E)
const italicLower = Array.from({ length: 26 }, (_, i) =>
  i === 7 ? "\u210E" : String.fromCodePoint(0x1d44e + i)
);
const italicUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d434 + i)
);

// Bold Italic: U+1D468-U+1D481 (upper), U+1D482-U+1D49B (lower)
const boldItalicLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d482 + i)
);
const boldItalicUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d468 + i)
);

// Monospace: U+1D670-U+1D689 (upper), U+1D68A-U+1D6A3 (lower), U+1D7F6-U+1D7FF (digits)
const monoLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d68a + i)
);
const monoUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d670 + i)
);
const monoDigits = Array.from({ length: 10 }, (_, i) =>
  String.fromCodePoint(0x1d7f6 + i)
);

// Script (Calligraphy): U+1D49C-U+1D4B5 (upper), U+1D4B6-U+1D4CF (lower)
// Exceptions: B->ℬ, E->ℰ, F->ℱ, H->ℋ, I->ℐ, L->ℒ, M->ℳ, R->ℛ, e->ℯ, g->ℊ, o->ℴ
const scriptUpperExceptions: Record<number, string> = {
  1: "\u212C", // B
  4: "\u2130", // E
  5: "\u2131", // F
  7: "\u210B", // H
  8: "\u2110", // I
  11: "\u2112", // L
  12: "\u2133", // M
  17: "\u211B", // R
};
const scriptLowerExceptions: Record<number, string> = {
  4: "\u212F", // e
  6: "\u210A", // g
  14: "\u2134", // o
};
const scriptUpper = Array.from(
  { length: 26 },
  (_, i) => scriptUpperExceptions[i] || String.fromCodePoint(0x1d49c + i)
);
const scriptLower = Array.from(
  { length: 26 },
  (_, i) => scriptLowerExceptions[i] || String.fromCodePoint(0x1d4b6 + i)
);

// Bold Script: U+1D4D0-U+1D4E9 (upper), U+1D4EA-U+1D503 (lower)
const boldScriptLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d4ea + i)
);
const boldScriptUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d4d0 + i)
);

// Fraktur (Gothic): U+1D504-U+1D51D (upper), U+1D51E-U+1D537 (lower)
// Exceptions: C->ℭ, H->ℌ, I->ℑ, R->ℜ, Z->ℨ
const frakturUpperExceptions: Record<number, string> = {
  2: "\u212D", // C
  7: "\u210C", // H
  8: "\u2111", // I
  17: "\u211C", // R
  25: "\u2128", // Z
};
const frakturUpper = Array.from(
  { length: 26 },
  (_, i) => frakturUpperExceptions[i] || String.fromCodePoint(0x1d504 + i)
);
const frakturLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d51e + i)
);

// Double-Struck (Outline): U+1D538-U+1D551 (upper), U+1D552-U+1D56B (lower), U+1D7D8-U+1D7E1 (digits)
// Exceptions: C->ℂ, H->ℍ, N->ℕ, P->ℙ, Q->ℚ, R->ℝ, Z->ℤ
const doubleStruckUpperExceptions: Record<number, string> = {
  2: "\u2102", // C
  7: "\u210D", // H
  13: "\u2115", // N
  15: "\u2119", // P
  16: "\u211A", // Q
  17: "\u211D", // R
  25: "\u2124", // Z
};
const doubleStruckUpper = Array.from(
  { length: 26 },
  (_, i) =>
    doubleStruckUpperExceptions[i] || String.fromCodePoint(0x1d538 + i)
);
const doubleStruckLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d552 + i)
);
const doubleStruckDigits = Array.from({ length: 10 }, (_, i) =>
  String.fromCodePoint(0x1d7d8 + i)
);

// Sans-Serif Bold: U+1D5D4-U+1D5ED (upper), U+1D5EE-U+1D607 (lower), U+1D7EC-U+1D7F5 (digits)
const sansBoldLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d5ee + i)
);
const sansBoldUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d5d4 + i)
);
const sansBoldDigits = Array.from({ length: 10 }, (_, i) =>
  String.fromCodePoint(0x1d7ec + i)
);

// Sans-Serif Italic: U+1D608-U+1D621 (upper), U+1D622-U+1D63B (lower)
const sansItalicLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d622 + i)
);
const sansItalicUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d608 + i)
);

// Sans-Serif Bold Italic: U+1D63C-U+1D655 (upper), U+1D656-U+1D66F (lower)
const sansBoldItalicLower = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d656 + i)
);
const sansBoldItalicUpper = Array.from({ length: 26 }, (_, i) =>
  String.fromCodePoint(0x1d63c + i)
);

// Small Caps: use Unicode Latin Small Capital letters
const smallCapsMap: Record<string, string> = {
  a: "\u1D00",
  b: "\u0299",
  c: "\u1D04",
  d: "\u1D05",
  e: "\u1D07",
  f: "\uA730",
  g: "\u0262",
  h: "\u029C",
  i: "\u026A",
  j: "\u1D0A",
  k: "\u1D0B",
  l: "\u029F",
  m: "\u1D0D",
  n: "\u0274",
  o: "\u1D0F",
  p: "\u1D18",
  q: "\u01EB",
  r: "\u0280",
  s: "\uA731",
  t: "\u1D1B",
  u: "\u1D1C",
  v: "\u1D20",
  w: "\u1D21",
  x: "\u02E3",
  y: "\u028F",
  z: "\u1D22",
};

// Superscript
const superscriptMap: Record<string, string> = {
  "0": "\u2070",
  "1": "\u00B9",
  "2": "\u00B2",
  "3": "\u00B3",
  "4": "\u2074",
  "5": "\u2075",
  "6": "\u2076",
  "7": "\u2077",
  "8": "\u2078",
  "9": "\u2079",
  a: "\u1D43",
  b: "\u1D47",
  c: "\u1D9C",
  d: "\u1D48",
  e: "\u1D49",
  f: "\u1DA0",
  g: "\u1D4D",
  h: "\u02B0",
  i: "\u2071",
  j: "\u02B2",
  k: "\u1D4F",
  l: "\u02E1",
  m: "\u1D50",
  n: "\u207F",
  o: "\u1D52",
  p: "\u1D56",
  r: "\u02B3",
  s: "\u02E2",
  t: "\u1D57",
  u: "\u1D58",
  v: "\u1D5B",
  w: "\u02B7",
  x: "\u02E3",
  y: "\u02B8",
  z: "\u1DBB",
};

// Combining characters for underline and strikethrough
export const COMBINING_UNDERLINE = "\u0332";
export const COMBINING_STRIKETHROUGH = "\u0336";

export type FontStyle =
  | "bold"
  | "italic"
  | "boldItalic"
  | "monospace"
  | "script"
  | "boldScript"
  | "fraktur"
  | "doubleStruck"
  | "sansBold"
  | "sansItalic"
  | "sansBoldItalic"
  | "smallCaps"
  | "superscript";

export interface FontStyleInfo {
  id: FontStyle;
  label: string;
  shortLabel: string;
  preview: string;
}

export const fontStyles: FontStyleInfo[] = [
  { id: "bold", label: "Bold", shortLabel: "B", preview: "𝐁𝐨𝐥𝐝" },
  { id: "italic", label: "Italic", shortLabel: "I", preview: "𝐼𝑡𝑎𝑙𝑖𝑐" },
  {
    id: "boldItalic",
    label: "Bold Italic",
    shortLabel: "BI",
    preview: "𝑩𝒐𝒍𝒅",
  },
  {
    id: "monospace",
    label: "Monospace",
    shortLabel: "M",
    preview: "𝙼𝚘𝚗𝚘",
  },
  { id: "script", label: "Script", shortLabel: "𝒮", preview: "𝒮𝒸𝓇𝒾𝓅𝓉" },
  {
    id: "boldScript",
    label: "Bold Script",
    shortLabel: "𝓑",
    preview: "𝓑𝓸𝓵𝓭",
  },
  {
    id: "fraktur",
    label: "Fraktur",
    shortLabel: "𝔉",
    preview: "𝔉𝔯𝔞𝔨𝔱𝔲𝔯",
  },
  {
    id: "doubleStruck",
    label: "Double Struck",
    shortLabel: "𝔻",
    preview: "𝔻𝕠𝕦𝕓𝕝𝕖",
  },
  {
    id: "sansBold",
    label: "Sans Bold",
    shortLabel: "𝗕",
    preview: "𝗦𝗮𝗻𝘀",
  },
  {
    id: "sansItalic",
    label: "Sans Italic",
    shortLabel: "𝘐",
    preview: "𝘚𝘢𝘯𝘴",
  },
  {
    id: "sansBoldItalic",
    label: "Sans Bold Italic",
    shortLabel: "𝙎",
    preview: "𝙎𝙖𝙣𝙨",
  },
  {
    id: "smallCaps",
    label: "Small Caps",
    shortLabel: "SC",
    preview: "Sᴍᴀʟʟ",
  },
  {
    id: "superscript",
    label: "Superscript",
    shortLabel: "x²",
    preview: "ˢᵘᵖᵉʳ",
  },
];

const fontMaps: Record<FontStyle, Map<string, string> | null> = {
  bold: buildMap(boldLower, boldUpper, boldDigits),
  italic: buildMap(italicLower, italicUpper),
  boldItalic: buildMap(boldItalicLower, boldItalicUpper),
  monospace: buildMap(monoLower, monoUpper, monoDigits),
  script: buildMap(scriptLower, scriptUpper),
  boldScript: buildMap(boldScriptLower, boldScriptUpper),
  fraktur: buildMap(frakturLower, frakturUpper),
  doubleStruck: buildMap(doubleStruckLower, doubleStruckUpper, doubleStruckDigits),
  sansBold: buildMap(sansBoldLower, sansBoldUpper, sansBoldDigits),
  sansItalic: buildMap(sansItalicLower, sansItalicUpper),
  sansBoldItalic: buildMap(sansBoldItalicLower, sansBoldItalicUpper),
  smallCaps: null,
  superscript: null,
};

const reverseUnicodeMap = new Map<string, string>();

for (const map of Object.values(fontMaps)) {
  if (!map) continue;
  for (const [plain, formatted] of map) {
    reverseUnicodeMap.set(formatted, plain);
  }
}

for (const [plain, formatted] of Object.entries(smallCapsMap)) {
  reverseUnicodeMap.set(formatted, plain);
}

for (const [plain, formatted] of Object.entries(superscriptMap)) {
  reverseUnicodeMap.set(formatted, plain);
}

export function convertText(text: string, style: FontStyle): string {
  if (style === "smallCaps") {
    return text
      .split("")
      .map((ch) => {
        const lower = ch.toLowerCase();
        if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) return ch;
        return smallCapsMap[lower] || ch;
      })
      .join("");
  }

  if (style === "superscript") {
    return text
      .split("")
      .map((ch) => superscriptMap[ch.toLowerCase()] || ch)
      .join("");
  }

  const map = fontMaps[style];
  if (!map) return text;

  return text
    .split("")
    .map((ch) => map.get(ch) || ch)
    .join("");
}

export function addUnderline(text: string): string {
  return Array.from(text)
    .map((ch) => (ch === " " || ch === "\n" ? ch : ch + COMBINING_UNDERLINE))
    .join("");
}

export function addStrikethrough(text: string): string {
  return Array.from(text)
    .map((ch) =>
      ch === " " || ch === "\n" ? ch : ch + COMBINING_STRIKETHROUGH
    )
    .join("");
}

export function clearUnicodeFormatting(text: string): string {
  return Array.from(text)
    .filter(
      (character) =>
        character !== COMBINING_UNDERLINE &&
        character !== COMBINING_STRIKETHROUGH
    )
    .map((character) => reverseUnicodeMap.get(character) || character)
    .join("");
}
