import { Lexer, Tokenizer, lexer, type MarkedToken, type Token, type Tokens } from "marked";
import { decodeHTMLStrict } from "entities";
import { convertText } from "./unicode-map";

export const MAX_MARKDOWN_LENGTH = 100_000;
export const MAX_MARKDOWN_FILE_BYTES = 200_000;
export type MarkdownMode = "plain" | "unicode";
export interface MarkdownNotice {
  id: string;
  message: string;
}
export interface MarkdownResult {
  text: string;
  changed: boolean;
  notices: MarkdownNotice[];
}

function decodeDestination(href: string, raw: string, syntax: "link" | "def"): string {
  // Decode entities before removing an escaped ampersand. Marked's default
  // destination loses that distinction, so reparse only this rare case with
  // escaped ampersands protected as numeric references. Escaped slashes pair up.
  const protectedSource = raw.replace(/\\([\\&])/g, (match, character: string) => character === "&" ? "&#38;" : match);
  if (protectedSource !== raw) {
    const tokenizer = new Tokenizer();
    new Lexer({ gfm: true, tokenizer });
    href = tokenizer[syntax](protectedSource)?.href ?? href;
  }
  return decodeHTMLStrict(href);
}

class TextTokenizer extends Tokenizer {
  override link(source: string) {
    const token = super.link(source);
    if (token) token.href = decodeDestination(token.href, token.raw, "link");
    return token;
  }

  override def(source: string) {
    const token = super.def(source);
    if (token) token.href = decodeDestination(token.href, token.raw, "def");
    return token;
  }
}

/** Parse structure without rendering HTML or fetching links and images. */
export function convertMarkdown(source: string, mode: MarkdownMode = "plain"): MarkdownResult {
  if (typeof source !== "string" || source.length > MAX_MARKDOWN_LENGTH) {
    throw new Error(`Markdown must be text of at most ${MAX_MARKDOWN_LENGTH.toLocaleString()} UTF-16 units.`);
  }
  if (mode !== "plain" && mode !== "unicode") throw new Error("Choose plain or unicode output.");
  const notices = new Map<string, string>();
  const note = (id: string, message: string) => notices.set(id, message);
  type Emphasis = { bold: boolean; italic: boolean };
  const plain: Emphasis = { bold: false, italic: false };
  const styleText = (text: string, emphasis: Emphasis, outputMode: MarkdownMode): string => {
    if (outputMode === "plain") return text;
    if (emphasis.bold && emphasis.italic) return convertText(text, "boldItalic");
    if (emphasis.bold) return convertText(text, "bold");
    if (emphasis.italic) return convertText(text, "italic");
    return text;
  };

  const inline = (tokens: Token[], emphasis: Emphasis = plain, outputMode: MarkdownMode = mode): string => tokens.map((raw): string => {
    const token = raw as MarkedToken;
    switch (token.type) {
      case "text":
        // Marked leaves named references encoded and HTML-escapes decoded numeric
        // references. Decode once; raw HTML and escape tokens stay literal.
        return token.tokens ? inline(token.tokens, emphasis, outputMode) : styleText(token.escaped ? token.text : decodeHTMLStrict(token.text), emphasis, outputMode);
      case "escape":
        return styleText(token.text, emphasis, outputMode);
      case "strong":
        return inline(token.tokens, { ...emphasis, bold: true }, outputMode);
      case "em":
        return inline(token.tokens, { ...emphasis, italic: true }, outputMode);
      case "del":
        note("strikethrough", "Markdown strikethrough markers were removed. The text is retained; apply a strike style in the editor if needed.");
        return inline(token.tokens, emphasis, outputMode);
      case "codespan":
        note("code", "Code is kept as ordinary text, without Unicode styling or executable formatting.");
        return token.text;
      case "link": {
        // CommonMark autolinks treat entities as literal URL characters.
        if (token.autolink) return token.text === token.href ? token.href : `${token.text} (${token.href})`;
        const href = token.href;
        const label = inline(token.tokens, emphasis, outputMode);
        const plainLabel = inline(token.tokens, plain, "plain");
        return plainLabel === href ? href : `${label} (${href})`;
      }
      case "image":
        note("image", "Images are represented by their description and URL. Upload the actual image separately in LinkedIn.");
        return `[Image: ${inline(token.tokens, plain, "plain") || "no description"}] (${token.href})`;
      case "checkbox":
        // The containing list item owns its task state, including loose lists.
        return "";
      case "br":
        return "\n";
      case "html":
        note("html", "HTML is preserved as literal text. Review or remove the tags before publishing; nothing is executed.");
        return raw.raw;
      default:
        note("unsupported", "An unsupported structure was kept as source text. Review it before copying.");
        return token.raw;
    }
  }).join("");

  const blocks = (tokens: Token[]): string => tokens.map((raw): string => {
    const token = raw as MarkedToken;
    switch (token.type) {
      case "space":
      case "def":
        return "";
      case "heading":
      case "paragraph":
        return `${inline(token.tokens)}\n\n`;
      case "text":
        return `${token.tokens ? inline(token.tokens) : token.text}\n\n`;
      case "code":
        note("code", "Code is kept as ordinary text, without Unicode styling or executable formatting.");
        return `${token.text}\n\n`;
      case "blockquote":
        return blocks(token.tokens).replace(/\n{1,2}$/, "").split("\n").map((line) => `> ${line}`).join("\n") + "\n\n";
      case "list": {
        const list = token as Tokens.List;
        const start = typeof list.start === "number" ? list.start : 1;
        return list.items.map((item, index) => {
          const prefix = list.ordered ? `${start + index}.` : "•";
          const checkbox = item.task ? (item.checked ? "[x] " : "[ ] ") : "";
          const body = item.tokens.filter((child) => child.type !== "checkbox" && child.type !== "space")
            .map((child) => blocks([child]).replace(/\n{1,2}$/, ""))
            .filter((part) => part !== "")
            .join(item.loose ? "\n\n" : "\n");
          return `${prefix} ${checkbox}${body.replace(/\n/g, "\n  ")}`;
        }).join(list.loose ? "\n\n" : "\n") + "\n\n";
      }
      case "table": {
        note("table", "The table was converted to labeled rows. Review the reading order before publishing.");
        const table = token as Tokens.Table;
        const headers = table.header.map((cell, index) => inline(cell.tokens) || `Column ${index + 1}`);
        const rows = table.rows.map((row) => row.map((cell, index) => `${headers[index]}: ${inline(cell.tokens)}`).join(" | "));
        return (rows.length ? rows.join("\n") : headers.join(" | ")) + "\n\n";
      }
      case "hr":
        return "---\n\n";
      case "html":
        note("html", "HTML is preserved as literal text. Review or remove the tags before publishing; nothing is executed.");
        return raw.raw + "\n\n";
      default:
        note("unsupported", "An unsupported structure was kept as source text. Review it before copying.");
        return token.raw + "\n\n";
    }
  }).join("");

  const text = blocks(lexer(source, { gfm: true, tokenizer: new TextTokenizer() })).replace(/\n{1,2}$/, "");
  return { text, changed: text !== source, notices: [...notices].map(([id, message]) => ({ id, message })) };
}
