const combiningMarkPattern = /\p{Mark}/u;
const emojiModifierPattern = /\p{Emoji_Modifier}/u;
const regionalIndicatorPattern = /\p{Regional_Indicator}/u;

function isGraphemeExtension(codePoint: string): boolean {
  const value = codePoint.codePointAt(0) ?? 0;
  return combiningMarkPattern.test(codePoint)
    || emojiModifierPattern.test(codePoint)
    || value === 0x20e3
    || (value >= 0xfe00 && value <= 0xfe0f)
    || (value >= 0xe0100 && value <= 0xe01ef);
}

export function segmentTextFallback(text: string): string[] {
  const codePoints = Array.from(text);
  const segments: string[] = [];

  for (let index = 0; index < codePoints.length;) {
    let segment = codePoints[index];
    const startsWithRegionalIndicator = regionalIndicatorPattern.test(codePoints[index]);
    index += 1;

    if (segment === "\r" && codePoints[index] === "\n") {
      segment += codePoints[index];
      index += 1;
    } else if (startsWithRegionalIndicator && regionalIndicatorPattern.test(codePoints[index] ?? "")) {
      segment += codePoints[index];
      index += 1;
    }

    while (index < codePoints.length) {
      if (isGraphemeExtension(codePoints[index])) {
        segment += codePoints[index];
        index += 1;
        continue;
      }

      if (codePoints[index] === "\u200d" && index + 1 < codePoints.length) {
        segment += codePoints[index] + codePoints[index + 1];
        index += 2;
        continue;
      }

      break;
    }

    segments.push(segment);
  }

  return segments;
}

function segmentText(text: string): string[] {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), ({ segment }) => segment);
  }

  return segmentTextFallback(text);
}

export function graphemeLength(text: string): number {
  return segmentText(text).length;
}

export function sliceGraphemes(text: string, limit: number): string {
  return segmentText(text).slice(0, limit).join("");
}

export function sliceUtf16UnitsPreservingGraphemes(text: string, limit: number): string {
  if (limit <= 0) return "";

  let output = "";
  for (const segment of segmentText(text)) {
    if (output.length + segment.length > limit) break;
    output += segment;
  }
  return output;
}
