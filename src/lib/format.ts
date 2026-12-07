import {
  convertText,
  addUnderline,
  addStrikethrough,
  clearUnicodeFormatting,
  type FontStyle,
} from "./unicode-map";

export type FormatAction =
  | { type: "font"; style: FontStyle }
  | { type: "underline" }
  | { type: "strikethrough" }
  | { type: "headline" }
  | { type: "bulletList" }
  | { type: "numberedList" }
  | { type: "clear" };

export function applyFormat(text: string, action: FormatAction): string {
  switch (action.type) {
    case "font":
      return convertText(text, action.style);
    case "underline":
      return addUnderline(text);
    case "strikethrough":
      return addStrikethrough(text);
    case "headline":
      return applyHeadlinePreset(text);
    case "bulletList":
      return toBulletList(text);
    case "numberedList":
      return toNumberedList(text);
    case "clear":
      return clearFormatting(text);
  }
}

/**
 * Convert lines into a bullet list.
 * Strips existing bullets/numbers/dashes, adds • prefix.
 */
function toBulletList(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      // Strip existing list prefixes
      const cleaned = trimmed.replace(/^(?:\d+[.)]\s*|[-*•◦▪▸►]\s*|→\s*)/, "");
      return `• ${cleaned}`;
    })
    .join("\n");
}

/**
 * Convert lines into a numbered list.
 * Strips existing bullets/numbers/dashes, adds 1. 2. 3. prefix.
 */
function toNumberedList(text: string): string {
  let num = 0;
  return text
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      num++;
      const cleaned = trimmed.replace(/^(?:\d+[.)]\s*|[-*•◦▪▸►]\s*|→\s*)/, "");
      return `${num}. ${cleaned}`;
    })
    .join("\n");
}

/**
 * HL (Headline) Preset:
 * 1. Bold the first line
 * 2. Convert "- " and "* " into "• "
 * 3. Convert "-> " into "→ "
 * 4. Add line spacing for readability
 */
function applyHeadlinePreset(text: string): string {
  const lines = text.split("\n");
  return lines
    .map((line, index) => {
      let processed = line;

      // Bold the first line
      if (index === 0 && processed.trim()) {
        processed = convertText(processed, "bold");
      }

      // Convert bullet patterns
      processed = processed.replace(/^(\s*)[-*]\s+/gm, "$1• ");

      // Convert arrow patterns
      processed = processed.replace(/->\s*/g, "→ ");
      processed = processed.replace(/=>\s*/g, "⇒ ");

      return processed;
    })
    .join("\n");
}

/**
 * Clear all Unicode formatting back to plain ASCII.
 * This reverses every character emitted by the shared Unicode maps.
 */
function clearFormatting(text: string): string {
  return clearUnicodeFormatting(text);
}

/**
 * Common symbols for LinkedIn posts
 */
export const symbols = {
  bullets: ["•", "◦", "▪", "▸", "▹", "►", "○", "●"],
  arrows: ["→", "←", "↑", "↓", "⇒", "⇐", "➜", "➤"],
  checkmarks: ["✓", "✔", "☑", "✅", "❌", "❎"],
  stars: ["★", "☆", "⭐", "✨", "💫"],
  separators: ["—", "–", "│", "║", "═", "━", "┃", "╌"],
  hands: ["👉", "👈", "👆", "👇", "🤝", "👏", "🙌"],
  business: ["📊", "📈", "📉", "💼", "🎯", "🏆", "💡", "🔑", "⚡", "🚀", "🔥"],
} as const;

export type SymbolCategory = keyof typeof symbols;
