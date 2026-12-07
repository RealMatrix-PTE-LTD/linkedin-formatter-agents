import { z } from "zod";
import { applyFormat } from "../src/lib/format";
import { fontStyles, type FontStyle } from "../src/lib/unicode-map";
import { auditLinkedInPost, applyPostAuditFix } from "../src/lib/post-audit";
import { getLinkedInConstraint, LINKEDIN_TEXT_CONSTRAINTS, type LinkedInConstraintId } from "../src/lib/linkedin-constraints";
import { convertMarkdown, MAX_MARKDOWN_LENGTH } from "../src/lib/markdown";
import release from "./release.json";

export const AGENT_VERSION = release.version;
export const MAX_REQUEST_BYTES = 524_288;
const text = z.string().max(MAX_MARKDOWN_LENGTH);
const action = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("font"), style: z.enum(fontStyles.map((item) => item.id) as [FontStyle, ...FontStyle[]]) }),
  z.strictObject({ type: z.enum(["underline", "strikethrough", "headline", "bulletList", "numberedList", "clear"]) }),
]);
const fix = z.enum(["trim_edges", "normalize_blank_lines", "remove_hidden_spacing", "normalize_bullets", "remove_unicode_styling"]);
export const inputSchemas = {
  format_text: z.strictObject({ text, action }),
  audit_post: z.strictObject({ text, fixes: z.array(fix).max(5).default([]) }),
  get_constraints: z.strictObject({ field: z.enum(LINKEDIN_TEXT_CONSTRAINTS.map((item) => item.id) as [LinkedInConstraintId, ...LinkedInConstraintId[]]).optional() }),
  convert_markdown: z.strictObject({ text, mode: z.enum(["plain", "unicode"]).default("plain") }),
};
export type ToolName = keyof typeof inputSchemas;
const metricSchema = z.object({ units: z.number(), graphemes: z.number(), remaining: z.number(), paragraphs: z.number(), styledGraphemes: z.number(), styledPercent: z.number() });
const findingSchema = z.object({ id: z.string(), severity: z.enum(["error", "warning"]), title: z.string(), description: z.string(), range: z.object({ start: z.number(), end: z.number() }).optional(), fix: fix.optional(), fixLabel: z.string().optional() });
const reportSchema = z.object({ metrics: metricSchema, findings: z.array(findingSchema), confirmations: z.array(z.string()) });
const constraintSchema = z.object({ id: z.string(), group: z.string(), label: z.string(), limit: z.number(), note: z.string(), fold: z.number().optional(), verification: z.enum(["documented", "observed", "account_dependent"]), sourceUrl: z.string().optional(), lastReviewed: z.string() });
const resultSchemas = {
  format_text: z.object({ text: z.string(), changed: z.boolean(), action, original: z.string() }),
  audit_post: z.object({ original: z.string(), text: z.string(), appliedFixes: z.array(fix), before: reportSchema, after: reportSchema, counting: z.string(), preview: z.string() }),
  get_constraints: z.object({ fields: z.array(constraintSchema), freshness: z.string() }),
  convert_markdown: z.object({ text: z.string(), changed: z.boolean(), notices: z.array(z.object({ id: z.string(), message: z.string() })) }),
};
export const outputSchemas = {
  format_text: z.object({ schemaVersion: z.literal("1"), tool: z.literal("format_text"), toolVersion: z.string(), result: resultSchemas.format_text }),
  audit_post: z.object({ schemaVersion: z.literal("1"), tool: z.literal("audit_post"), toolVersion: z.string(), result: resultSchemas.audit_post }),
  get_constraints: z.object({ schemaVersion: z.literal("1"), tool: z.literal("get_constraints"), toolVersion: z.string(), result: resultSchemas.get_constraints }),
  convert_markdown: z.object({ schemaVersion: z.literal("1"), tool: z.literal("convert_markdown"), toolVersion: z.string(), result: resultSchemas.convert_markdown }),
};
export const descriptions: Record<ToolName, string> = {
  format_text: "Apply an explicitly selected Unicode style or list transformation locally. Changes text only; does not publish. Use sparse emphasis and review the returned original and result.",
  audit_post: "Check a LinkedIn post with the website's rules. Returns counts and explainable findings. Only applies explicitly requested fixes. UTF-16 limits and feed folds are estimates; LinkedIn's editor is authoritative.",
  get_constraints: "Read bundled LinkedIn field limits with verification level, sources and review dates. These are static reference data, not a live platform lookup.",
  convert_markdown: "Convert Markdown to paste-ready text locally. Ordinary text is the default; optional Unicode emphasis. Retains visible link URLs and reports code, table, image and HTML handling. Does not execute HTML or retrieve URLs.",
};

export function runTool(name: ToolName, args: unknown) {
  let result: unknown;
  switch (name) {
    case "format_text": {
      const input = inputSchemas.format_text.parse(args);
      const formatted = applyFormat(input.text, input.action);
      result = { text: formatted, original: input.text, changed: formatted !== input.text, action: input.action };
      break;
    }
    case "audit_post": {
      const input = inputSchemas.audit_post.parse(args);
      const repaired = input.fixes.reduce((value, selected) => applyPostAuditFix(value, selected), input.text);
      result = { original: input.text, text: repaired, appliedFixes: input.fixes, before: auditLinkedInPost(input.text), after: auditLinkedInPost(repaired), counting: "units uses UTF-16; graphemes counts visible clusters. LinkedIn's editor remains authoritative near limits.", preview: "Feed-fold positions are planning estimates, not a prediction of every device or LinkedIn client." };
      break;
    }
    case "get_constraints": {
      const input = inputSchemas.get_constraints.parse(args);
      result = { fields: input.field ? [getLinkedInConstraint(input.field)] : LINKEDIN_TEXT_CONSTRAINTS, freshness: "Bundled reference data. Check each lastReviewed date, verification and sourceUrl. Account-dependent limits may differ." };
      break;
    }
    case "convert_markdown": {
      const input = inputSchemas.convert_markdown.parse(args);
      result = convertMarkdown(input.text, input.mode);
      break;
    }
    default:
      throw new Error("Unknown tool. Use format_text, audit_post, get_constraints or convert_markdown.");
  }
  return outputSchemas[name].parse({ schemaVersion: "1", tool: name, toolVersion: AGENT_VERSION, result });
}

export function executeRequest(value: unknown) {
  const request = z.strictObject({ tool: z.enum(["format_text", "audit_post", "get_constraints", "convert_markdown"]), arguments: z.unknown() }).parse(value);
  return runTool(request.tool, request.arguments);
}
