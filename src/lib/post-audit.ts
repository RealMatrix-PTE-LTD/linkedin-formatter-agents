import { applyFormat } from "./format";
import { LINKEDIN_POST_LIMIT } from "./linkedin-constraints";
import { graphemeLength } from "./text-metrics";

export { LINKEDIN_POST_LIMIT } from "./linkedin-constraints";
export const MOBILE_FOLD_ESTIMATE = 140;
export const DESKTOP_FOLD_ESTIMATE = 210;

export type PostAuditSeverity = "error" | "warning";

export type PostAuditFix =
  | "trim_edges"
  | "normalize_blank_lines"
  | "remove_hidden_spacing"
  | "normalize_bullets"
  | "remove_unicode_styling";

export interface TextRange {
  start: number;
  end: number;
}

export interface PostAuditFinding {
  id: string;
  severity: PostAuditSeverity;
  title: string;
  description: string;
  range?: TextRange;
  fix?: PostAuditFix;
  fixLabel?: string;
}

export interface PostAuditMetrics {
  units: number;
  graphemes: number;
  remaining: number;
  paragraphs: number;
  styledGraphemes: number;
  styledPercent: number;
}

export interface PostAuditReport {
  metrics: PostAuditMetrics;
  findings: PostAuditFinding[];
  confirmations: string[];
}

interface GraphemeSegment {
  segment: string;
  index: number;
}

const HIDDEN_SPACING_PATTERN = /[\u00a0\u200b\u2060\ufeff]/gu;
const BULLET_LINE_PATTERN = /^(\s*)([-*•◦▪▸►→])\s+/gmu;
const HASHTAG_PATTERN = /(^|\s)#[\p{L}\p{N}_]+/gu;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

function segmentText(text: string): GraphemeSegment[] {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), ({ segment, index }) => ({
      segment,
      index,
    }));
  }

  let index = 0;
  return Array.from(text, (segment) => {
    const item = { segment, index };
    index += segment.length;
    return item;
  });
}

function paragraphRanges(text: string): TextRange[] {
  const ranges: TextRange[] = [];
  const pattern = /\S[\s\S]*?(?=\n\s*\n|$)/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const raw = match[0];
    const trimmedEnd = raw.search(/\s+$/);
    ranges.push({
      start: match.index,
      end: trimmedEnd === -1 ? match.index + raw.length : match.index + trimmedEnd,
    });
  }

  return ranges.filter((range) => range.end > range.start);
}

function countStyledGraphemes(text: string): { styled: number; eligible: number } {
  let styled = 0;
  let eligible = 0;

  for (const { segment } of segmentText(text)) {
    const plain = applyFormat(segment, { type: "clear" });
    if (![...plain].some((character) => /[\p{L}\p{N}]/u.test(character))) {
      continue;
    }

    eligible += 1;
    if (plain !== segment) styled += 1;
  }

  return { styled, eligible };
}

function firstEmojiRun(text: string): TextRange | undefined {
  const segments = segmentText(text);
  let runStart = -1;
  let runLength = 0;

  for (const item of segments) {
    if (EMOJI_PATTERN.test(item.segment)) {
      if (runLength === 0) runStart = item.index;
      runLength += 1;
      if (runLength >= 4) {
        return { start: runStart, end: item.index + item.segment.length };
      }
    } else {
      runStart = -1;
      runLength = 0;
    }
  }

  return undefined;
}

export function auditLinkedInPost(text: string): PostAuditReport {
  const units = text.length;
  const graphemes = graphemeLength(text);
  const ranges = paragraphRanges(text);
  const styled = countStyledGraphemes(text);
  const styledPercent = styled.eligible === 0
    ? 0
    : Math.round((styled.styled / styled.eligible) * 100);
  const findings: PostAuditFinding[] = [];

  if (units > LINKEDIN_POST_LIMIT) {
    findings.push({
      id: "post_over_limit",
      severity: "error",
      title: "Post is over the estimated limit",
      description: `${(units - LINKEDIN_POST_LIMIT).toLocaleString()} UTF-16 units need to be removed before publishing. LinkedIn's editor remains authoritative near the limit.`,
    });
  } else if (units >= LINKEDIN_POST_LIMIT * 0.9) {
    findings.push({
      id: "post_near_limit",
      severity: "warning",
      title: "Post is close to the estimated limit",
      description: `${(LINKEDIN_POST_LIMIT - units).toLocaleString()} UTF-16 units remain. Styled Unicode and emoji can use more than one unit.`,
    });
  }

  const leadingWhitespace = text.match(/^\s+/u);
  const trailingWhitespace = text.match(/\s+$/u);
  if (text && (leadingWhitespace || trailingWhitespace)) {
    const range = leadingWhitespace
      ? { start: 0, end: leadingWhitespace[0].length }
      : { start: units - (trailingWhitespace?.[0].length ?? 0), end: units };
    findings.push({
      id: "edge_whitespace",
      severity: "warning",
      title: "Extra space at the edge of the draft",
      description: "Leading or trailing whitespace can create an unintended gap after paste.",
      range,
      fix: "trim_edges",
      fixLabel: "Trim edges",
    });
  }

  const blankLines = /(?:\r?\n){3,}/u.exec(text);
  if (blankLines) {
    findings.push({
      id: "excess_blank_lines",
      severity: "warning",
      title: "Too many consecutive blank lines",
      description: "Keep one blank line between sections for a predictable paste and easier scanning.",
      range: { start: blankLines.index, end: blankLines.index + blankLines[0].length },
      fix: "normalize_blank_lines",
      fixLabel: "Clean blank lines",
    });
  }

  const hiddenSpacing = HIDDEN_SPACING_PATTERN.exec(text);
  HIDDEN_SPACING_PATTERN.lastIndex = 0;
  if (hiddenSpacing) {
    findings.push({
      id: "hidden_spacing",
      severity: "warning",
      title: "Hidden or non-standard spacing detected",
      description: "The draft contains a non-breaking, zero-width, word-joiner, or byte-order character that can make editing unpredictable.",
      range: { start: hiddenSpacing.index, end: hiddenSpacing.index + hiddenSpacing[0].length },
      fix: "remove_hidden_spacing",
      fixLabel: "Clean hidden spacing",
    });
  }

  const bulletMatches = Array.from(text.matchAll(BULLET_LINE_PATTERN));
  BULLET_LINE_PATTERN.lastIndex = 0;
  const bulletMarkers = new Set(bulletMatches.map((match) => match[2]));
  if (bulletMatches.length >= 2 && bulletMarkers.size >= 2) {
    const first = bulletMatches[0];
    findings.push({
      id: "mixed_bullets",
      severity: "warning",
      title: "List uses mixed bullet markers",
      description: `This list mixes ${bulletMarkers.size} marker styles. A single marker makes the structure easier to scan.`,
      range: { start: first.index, end: first.index + first[0].length },
      fix: "normalize_bullets",
      fixLabel: "Use • bullets",
    });
  }

  const firstParagraph = ranges[0];
  if (firstParagraph) {
    const opening = text.slice(firstParagraph.start, firstParagraph.end);
    if (graphemeLength(opening) > DESKTOP_FOLD_ESTIMATE) {
      findings.push({
        id: "opening_beyond_fold",
        severity: "warning",
        title: "Opening may run past the desktop fold",
        description: `The first paragraph is ${graphemeLength(opening).toLocaleString()} visible characters. The preview uses about ${DESKTOP_FOLD_ESTIMATE} as a desktop reference, not a guaranteed LinkedIn cutoff.`,
        range: firstParagraph,
      });
    }
  }

  const denseParagraphs = ranges.filter(
    (range) => graphemeLength(text.slice(range.start, range.end)) > 450
  );
  if (denseParagraphs.length > 0) {
    const range = denseParagraphs[0];
    findings.push({
      id: "dense_paragraph",
      severity: "warning",
      title: denseParagraphs.length === 1 ? "One paragraph is dense" : `${denseParagraphs.length} paragraphs are dense`,
      description: "A paragraph over 450 visible characters can be difficult to scan in a narrow mobile feed. Consider splitting it at a natural transition.",
      range,
    });
  }

  const emojiRun = firstEmojiRun(text);
  if (emojiRun) {
    findings.push({
      id: "emoji_run",
      severity: "warning",
      title: "Four or more emoji appear together",
      description: "A long emoji run can distract from the message and may be announced verbosely by assistive technology.",
      range: emojiRun,
    });
  }

  const hashtags = Array.from(text.matchAll(HASHTAG_PATTERN));
  HASHTAG_PATTERN.lastIndex = 0;
  if (hashtags.length > 5) {
    const firstExtra = hashtags[5];
    const hashOffset = firstExtra[0].indexOf("#");
    findings.push({
      id: "many_hashtags",
      severity: "warning",
      title: `${hashtags.length} hashtags may reduce readability`,
      description: "This is an editorial readability check, not a claim about distribution. Keep only tags that help identify the topic.",
      range: {
        start: firstExtra.index + hashOffset,
        end: firstExtra.index + firstExtra[0].length,
      },
    });
  }

  if (styled.eligible >= 20 && styledPercent > 35) {
    findings.push({
      id: "heavy_unicode_styling",
      severity: "warning",
      title: `${styledPercent}% of letters and numbers use styled Unicode`,
      description: "Heavy Unicode styling can be harder for screen readers and may stop important words matching their plain-text form.",
      fix: "remove_unicode_styling",
      fixLabel: "Convert to plain text",
    });
  }

  const confirmations: string[] = [];
  if (text && units <= LINKEDIN_POST_LIMIT) {
    confirmations.push("Inside the estimated 3,000-unit post limit");
  }
  if (text && firstParagraph && graphemeLength(text.slice(firstParagraph.start, firstParagraph.end)) <= DESKTOP_FOLD_ESTIMATE) {
    confirmations.push("Opening fits the approximate desktop fold");
  }
  if (text && !hiddenSpacing) {
    confirmations.push("No hidden pasted spacing detected");
  }
  if (text && styledPercent <= 35) {
    confirmations.push("Unicode styling is limited or absent");
  }

  return {
    metrics: {
      units,
      graphemes,
      remaining: LINKEDIN_POST_LIMIT - units,
      paragraphs: ranges.length,
      styledGraphemes: styled.styled,
      styledPercent,
    },
    findings,
    confirmations,
  };
}

export function applyPostAuditFix(text: string, fix: PostAuditFix): string {
  switch (fix) {
    case "trim_edges":
      return text.trim();
    case "normalize_blank_lines":
      return text.replace(/(?:\r?\n){3,}/g, "\n\n");
    case "remove_hidden_spacing":
      return text
        .replace(/\u00a0/g, " ")
        .replace(/[\u200b\u2060\ufeff]/g, "");
    case "normalize_bullets":
      return text.replace(BULLET_LINE_PATTERN, "$1• ");
    case "remove_unicode_styling":
      return applyFormat(text, { type: "clear" });
  }
}
