# LinkedIn Formatter Agent Tools

Deterministic local tools for preparing LinkedIn drafts. Unicode formatting,
Markdown conversion, post checks, and bundled field constraints share the core
used by [LinkedIn Formatter](https://linkedinformatter.net).

Requires **Node.js 20.19 or later**. No LinkedIn account, API key, or runtime npm
installation is needed for the downloadable tools. This is a **local stdio MCP**,
not a hosted HTTP endpoint. The tools do not publish posts or retrieve profiles.

## Install with your agent

Open [the installation page](https://linkedinformatter.net/for-agents), choose
**Codex**, **Claude Code**, or another agent, then copy the **install prompt** into
your agent. Choose **Skill** for the publishing workflow or **MCP** for tool access.
The prompt follows [INSTALL.md](INSTALL.md), installs v0.1.0 for the current
project, preserves existing settings, and runs a smoke test.

For a terminal install of the Skill (Node.js 22.20+ for the third-party installer):

```sh
node -e "const fs=require('node:fs'); if (['.agents/skills/linkedin-publishing','.claude/skills/linkedin-publishing'].some(p=>fs.lstatSync(p,{throwIfNoEntry:false}))) { console.error('Skill already exists. Use the install prompt to review it.'); process.exit(1); }" &&
npx skills@1.10.1 add RealMatrix-PTE-LTD/linkedin-formatter-agents@v0.1.0 --skill linkedin-publishing --agent codex --copy
```

Run the whole command in bash/zsh or PowerShell 7+, from the project folder.
The preflight check stops if a Skill already exists. The installer can skip
confirmation in agent sessions, so keep the check. Choose Project if prompted.
Use the website prompt to review existing installs or set up another host;
see [the guide](INSTALL.md) for the guarded Claude Code command.
The Skill includes its script; no source build is needed. See
[the installation guide](INSTALL.md) for host paths, MCP configuration, checksum
verification, other agents, and installation with Node.js 20.19+ using the ZIP.

After installation, ask your agent to use `linkedin-publishing` to convert a
Markdown draft to plain LinkedIn text and audit the result without publishing.

## Manual downloads · v0.1.0

- [CLI + MCP + Skill ZIP](https://github.com/RealMatrix-PTE-LTD/linkedin-formatter-agents/releases/download/v0.1.0/linkedin-formatter-agents-v0.1.0.zip)
- [Skill ZIP](https://github.com/RealMatrix-PTE-LTD/linkedin-formatter-agents/releases/download/v0.1.0/linkedin-publishing-v0.1.0.zip)
- [SHA-256 checksums](https://github.com/RealMatrix-PTE-LTD/linkedin-formatter-agents/releases/download/v0.1.0/SHA256SUMS)

Download and extract the tools ZIP, then run commands from its extracted folder.
Compare the ZIP's SHA-256 with the published `SHA256SUMS` (for example with
`shasum -a 256 <downloaded-file>` or PowerShell `Get-FileHash`).

## CLI

The archive includes a synthetic request in `examples/format.json`:

```json
{
  "tool": "format_text",
  "arguments": {
    "text": "hi 🌱 你好",
    "action": { "type": "font", "style": "italic" }
  }
}
```

In a shell with stdin redirection:

```sh
node cli.cjs < examples/format.json
```

In PowerShell:

```powershell
Get-Content -Raw -Encoding utf8 examples/format.json | node cli.cjs
```

`result.text` is `ℎ𝑖 🌱 你好`. The response has `schemaVersion`, `toolVersion`,
`tool`, and `result`. Requests are one JSON object through stdin. Invalid input
produces a nonzero exit code and a fixed stderr diagnostic without echoing drafts.
One text input is limited to 100,000 UTF-16 units; a CLI request to 512 KiB.

| Tool | Arguments | Behavior |
| --- | --- | --- |
| `format_text` | `text`, `action` | Apply an explicit font, decoration, or list action |
| `audit_post` | `text`, optional `fixes` | Return counts and findings; only selected fixes run |
| `convert_markdown` | `text`, optional `mode` | Convert to `plain` (default) or `unicode` emphasis |
| `get_constraints` | optional `field` | Return bundled rules, sources, verification, and review dates |

For font actions, use `{"type":"font","style":"bold"}`. Other action types:
`underline`, `strikethrough`, `headline`, `bulletList`, `numberedList`, `clear`.
See [the Skill](skills/linkedin-publishing/SKILL.md) for style and fix IDs.
The MCP's tool discovery exposes the full argument and result schemas.

## Local MCP

Configure a host that supports stdio processes to run the extracted `mcp.cjs`:

```json
{
  "mcpServers": {
    "linkedin-formatter": {
      "command": "node",
      "args": ["/absolute/path/to/linkedin-formatter-agents-v0.1.0/mcp.cjs"]
    }
  }
}
```

`mcpServers` is an example of a common JSON configuration shape, not a universal
host format. Use your host's documented location and nesting. Windows paths must
use valid JSON escaping. Use an absolute Node executable if the host does not
inherit your PATH. The process waits for MCP messages; it is not a web server.

The MCP SDK and dependencies are bundled. No repository checkout or `node_modules`
is needed. Four tools return structured JSON plus its text equivalent. stdout
contains only protocol messages. Verification uses an SDK client with protocol
2025-11-25; support for each agent GUI needs separate host verification.

## Skill

Extract the Skill ZIP and copy its `linkedin-publishing` folder into your agent's
supported Skill directory. The full tools ZIP and this repository also contain
that folder under `skills/`. Preserve its `scripts`, `LICENSE`, and
`THIRD_PARTY_NOTICES.txt` files. It runs on Node without npm installation.

Skill discovery and installation locations depend on the host. The Skill calls
the supplied deterministic script rather than asking the model to invent Unicode
characters. It can also use the equivalent MCP tools when already connected.

## Content and privacy

- Formatting, checking, and conversion make no network calls or telemetry.
- Tools do not save drafts. Returned JSON can contain original and converted text;
  the caller controls any output files or logs. The agent host's model and storage
  practices still apply.
- Counts distinguish UTF-16 units from grapheme clusters. Limits are bundled
  reference data, not live platform lookups; retain verification and review dates.
  Feed folds and previews are estimates. LinkedIn's actual editor is authoritative.
- Markdown links keep visible URLs; quotes keep `>` markers. Code stays ordinary
  text, tables become labeled rows, images retain descriptions/URLs, and HTML is
  literal text. Nothing executes HTML or fetches URLs. Review conversion notices.
- Use Unicode emphasis sparingly and preserve ordinary text for essential content.
  Review the prepared text before manual publishing.

## Build from source

```sh
npm ci
npm run check
```

This builds standalone files under `build/agents` and the portable Skill under
`build/skills`. To call the source build, use
`node build/agents/cli.cjs < examples/format.json`. `check` includes strict type
checking, tool discovery/calls, malformed and oversized requests, and running the
bundled MCP/Skill outside the checkout with no runtime dependency directory.

`npm run release:package` builds versioned ZIPs, manifests, and SHA-256 checksums
under `build/releases/v0.1.0`. Packaging additionally requires Python 3;
using the released tools only requires Node. This command does not publish.

The website's development workspace exports this repository from an explicit
source allowlist. Core changes must be synchronized with the website before a
new version is published. Issues and pull requests are welcome here.

An optional GitHub Actions template is provided at `agents/release/check.yml`.
Activating it under `.github/workflows/` requires GitHub workflow write permission.

## License

MIT, copyright RealMatrix PTE LTD. Bundled third-party licenses are retained in
`THIRD_PARTY_NOTICES.txt` and each downloadable package.
