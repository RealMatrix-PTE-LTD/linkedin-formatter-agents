---
name: linkedin-publishing
description: "Prepare a user's LinkedIn draft for manual publishing: convert Markdown, apply requested Unicode emphasis, check formatting and field limits, and explain repairs using local deterministic tools. Use when preparing LinkedIn text; the skill does not read profiles, connect accounts, or publish posts."
---

# Prepare LinkedIn text

Requires Node.js 20.19 or later and an agent able to execute local scripts. The
distributed Skill includes its standalone script and needs no npm install.
A development checkout may contain a runner that requires `npm ci` and
`npm run agent:build` first; it reports a missing build when necessary.

Use the supplied local tool for exact conversion and counting. Preserve the user's
meaning and chosen writing style. Do not replace ordinary body text with decorative
Unicode unless requested; offer a plain-text version when emphasis is used.

## Run the tool

Resolve paths from this Skill's directory. Write a JSON request to a local temporary
file using a structured file-writing tool, then pass it through stdin:

```sh
node <skill-directory>/scripts/linkedin-tools.cjs < <request-file>
```

Use actual paths, quote shell paths, and keep draft contents out of command-line
arguments. The JSON envelope is `{"tool":"audit_post","arguments":{"text":"A draft"}}`.
The response contains `schemaVersion`, `toolVersion`, `tool`, and `result`.

Available tools:

- `convert_markdown`: `text`, optional `mode` (`plain`, the default, or `unicode`).
- `format_text`: `text`, `action`. For fonts, pass `{"type":"font","style":"bold"}`
  and select a style ID: `bold`, `italic`, `boldItalic`, `monospace`, `script`,
  `boldScript`, `fraktur`, `doubleStruck`, `sansBold`, `sansItalic`,
  `sansBoldItalic`, `smallCaps`, or `superscript`. For other actions, pass
  `{"type":"underline"}` and select the type: `underline`, `strikethrough`,
  `headline`, `bulletList`, `numberedList`, or `clear`.
  Run `--help` for the request envelope.
- `audit_post`: `text`, optional `fixes` array. Fix IDs: `trim_edges`,
  `normalize_blank_lines`, `remove_hidden_spacing`, `normalize_bullets`,
  `remove_unicode_styling`. Omitting fixes only checks the draft.
- `get_constraints`: optional `field` such as `post`, `headline`, `about`,
  `connection_note`, or `message`; omit it for all available fields.

Each text input is limited to 100,000 UTF-16 units; a CLI request is limited to
512 KiB. Tools do not retrieve URLs or contact LinkedIn. If a local MCP providing
these tools is already connected, it can be used instead of the script.

## Prepare and review

Convert Markdown only when the source uses that syntax. Inspect conversion notices
for HTML, images, tables and code; keep URLs and meaningful content. Run
`audit_post` on the final text. Apply only fixes that the user's request authorizes,
then check the result again. `format_text` affects its entire input, so pass only
the intended span when the user requests selected emphasis.

Return the prepared text, a short account of changes, and any unresolved warnings.
Counts distinguish UTF-16 units from visible grapheme clusters. Treat fold positions
as estimates and field limits according to their verification level, source and
review date; bundled rules are not live platform data. The actual LinkedIn composer
is authoritative. Do not promise ranking, reach, accessibility compliance or a
pixel-perfect preview.

## Recovery and data handling

On invalid requests, preserve the original draft, check the request schema and
size, and retry only after correcting the input. Never silently truncate a draft.
If the source-checkout runner reports a missing build, run the documented setup
from that checkout; a copied packaged Skill does not need npm installation.

The formatter performs no network calls or telemetry. The agent host's own model
and storage behavior still apply. Do not put drafts into URLs or logs, and follow
the user's preferences for local temporary files. Publishing and account actions
are outside this Skill's capabilities.
