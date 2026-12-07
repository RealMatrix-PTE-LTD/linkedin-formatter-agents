# Install LinkedIn Formatter for your agent

Use [the website's install prompt](https://linkedinformatter.net/for-agents) in
Codex, Claude Code, or another coding agent with local file and terminal access.
Choose **Skill** for a guided LinkedIn writing workflow, or **MCP** for direct
tool calls. Either option is enough to start.

This guide owns the installation procedure used by those prompts. Current tool
version: **0.1.0**. Tools need **Node.js 20.19+**, no LinkedIn account or API
key. Installation downloads files; formatting itself makes no network requests.
Use commands suitable for the user's OS and shell. Preserve existing installs
and unrelated configuration. Do not replace a configuration file wholesale.

## Agent-led installation

1. Check `node --version`. If Node is missing or older than 20.19, explain the
   prerequisite before continuing. Do not silently change the user's Node setup.
2. Download the appropriate **v0.1.0** ZIP and [SHA256SUMS](https://github.com/RealMatrix-PTE-LTD/linkedin-formatter-agents/releases/download/v0.1.0/SHA256SUMS):
   - [Skill ZIP](https://github.com/RealMatrix-PTE-LTD/linkedin-formatter-agents/releases/download/v0.1.0/linkedin-publishing-v0.1.0.zip) for a Skill.
   - [Tools ZIP](https://github.com/RealMatrix-PTE-LTD/linkedin-formatter-agents/releases/download/v0.1.0/linkedin-formatter-agents-v0.1.0.zip) for MCP or CLI.
3. Compute the ZIP's SHA-256 and compare it with that exact filename's published
   value before extracting. Use `shasum -a 256`, `sha256sum`, PowerShell
   `Get-FileHash -Algorithm SHA256`, or an equivalent local hash API. Stop on a
   mismatch. Extract into a temporary staging directory first.
4. Follow the selected host/integration section below. Keep the complete package,
   including bundled scripts, licenses, and notices. Use persistent paths rather
   than leaving a server command pointed at a temporary download directory.
5. Run the smoke test below using synthetic text. Report the version, installed
   path, checks completed, and any host reload/approval still needed. A saved
   configuration alone does not prove that the host has connected.

If a destination or named MCP entry already exists, inspect it first. Reuse a
working matching version; preserve a different or customized install until the
user chooses to replace it. Follow the host's permission requirements.

## Codex Skill

Copy the complete extracted `linkedin-publishing` directory to the current
project's `.agents/skills/linkedin-publishing`. In particular, keep
`scripts/linkedin-tools.cjs`, not just `SKILL.md`.

Run the Skill smoke test below. Codex detects Skill changes; if the Skill does
not appear, start a new chat or restart the host. Invoke it with
`$linkedin-publishing` or select it in `/skills` where available.

For an installation across all projects, the documented user location is
`~/.agents/skills/linkedin-publishing`. Use it only when the user requests that
scope. No MCP configuration is needed for the Skill's bundled script.

## Claude Code Skill

Copy the complete extracted `linkedin-publishing` directory to the current
project's `.claude/skills/linkedin-publishing` and run the Skill smoke test.
Invoke it as `/linkedin-publishing`. If discovery has not refreshed, start a new
session. For user scope, use `~/.claude/skills/linkedin-publishing` only when
requested. No MCP configuration is needed for the bundled script.

## Other agents' Skills

Check the host's documentation for its project Skill discovery directory and
support for local scripts. Copy the complete Skill there and run the smoke test.
Do not assume every host uses Codex or Claude Code's paths. If the host cannot
run local scripts, explain that this integration is not supported there; the
website's formatter is available without installation.

## Optional terminal Skill installation

The third-party [Vercel Skills CLI](https://github.com/vercel-labs/skills) v1.10.1 can
install the same bundled Skill directly from our public release tag. It requires
**Node.js 22.20+**, separately from the tools' 20.19+ requirement. Run from the
project where you want the Skill. For macOS/Linux bash or zsh, or PowerShell 7+,
run the complete command, including the check before `&&`:

```sh
node -e "const fs=require('node:fs'); if (['.agents/skills/linkedin-publishing','.claude/skills/linkedin-publishing'].some(p=>fs.lstatSync(p,{throwIfNoEntry:false}))) { console.error('Skill already exists. Use the install prompt to review it.'); process.exit(1); }" &&
npx skills@1.10.1 add RealMatrix-PTE-LTD/linkedin-formatter-agents@v0.1.0 --skill linkedin-publishing --agent codex --copy
```

For Claude Code:

```sh
node -e "const fs=require('node:fs'); if (['.agents/skills/linkedin-publishing','.claude/skills/linkedin-publishing'].some(p=>fs.lstatSync(p,{throwIfNoEntry:false}))) { console.error('Skill already exists. Use the install prompt to review it.'); process.exit(1); }" &&
npx skills@1.10.1 add RealMatrix-PTE-LTD/linkedin-formatter-agents@v0.1.0 --skill linkedin-publishing --agent claude-code --copy
```

The check stops before the installer runs if either the shared or Claude Code
Skill destination already exists, including a symlink. Use the agent-led method
to inspect an existing install rather than removing the check. The Skills CLI
can automatically enable non-interactive mode inside an agent, even without
`--yes`; removing that flag alone does not prevent overwriting. Choose
**Project** when asked, and review any installation summary before continuing.

For other agents, inspect the available Skill without installing:

```sh
npx skills@1.10.1 add RealMatrix-PTE-LTD/linkedin-formatter-agents@v0.1.0 --skill linkedin-publishing --list
```

Then use the agent-led procedure and the host's documented destination; the
shared/Claude destination checks above do not cover every other host. For other
shells, including Windows PowerShell 5, use the agent-led method as well.
Only select user/global scope when that is what you intend. The installer has its
own network/telemetry behavior; `DO_NOT_TRACK=1` disables its telemetry and
security-audit requests. The agent-led ZIP method above does not require this
installer, Git, or npm installation of the formatter.

## Codex local MCP

Keep the extracted tools folder in a persistent location. Merge this table into
the current project's `.codex/config.toml`, preserving existing settings. Replace
the example with the actual absolute path:

```toml
[mcp_servers.linkedin-formatter]
command = "node"
args = ["/absolute/path/to/linkedin-formatter-agents-v0.1.0/mcp.cjs"]
```

Use an absolute Node executable if the host does not inherit the terminal's PATH.
Serialize Windows paths correctly in TOML, for example with forward slashes.
Project configuration requires a trusted project. Reload the host if needed and
check `/mcp` for the server and its four tools; call `get_constraints` for `post`
to verify a real connection.

For **user scope**, the Codex CLI can instead register the server in its user
configuration:

```sh
codex mcp add linkedin-formatter -- node "/absolute/path/to/linkedin-formatter-agents-v0.1.0/mcp.cjs"
```

Do not use that command when the user requested only project scope. Use the
host's config location if `CODEX_HOME` is customized.

## Claude Code local MCP

Keep the extracted tools folder in a persistent location. Run from the user's
project, replacing the example with the actual absolute path:

```sh
claude mcp add --transport stdio --scope local linkedin-formatter -- node "/absolute/path/to/linkedin-formatter-agents-v0.1.0/mcp.cjs"
```

`local` scope applies only to this project and stores the entry in Claude Code's
user settings. Use `--scope project` only for a shared `.mcp.json`, or `--scope
user` for all projects, when requested. Preserve any existing server entry.
Use an absolute Node executable when necessary. Check `/mcp` in Claude Code,
complete host approval if required, and call `get_constraints` for `post`.

## Other agents' local MCP

The host must support local **stdio** servers. Configure it to launch `node`
with the actual absolute path to `mcp.cjs`. Use the host's documented format;
Codex uses TOML, while some other clients use an `mcpServers` JSON object. There
is no hosted HTTP endpoint. Browser-only clients that accept only remote MCP
URLs cannot connect to this local process.

## Smoke tests and completion

Write the following synthetic request to a temporary `request.json` using a
file-writing tool. Keep actual drafts out of shell arguments and test logs.

```json
{"tool":"format_text","arguments":{"text":"hi 🌱 你好","action":{"type":"font","style":"italic"}}}
```

For a Skill, run its **installed** script, using the real path:

```sh
node "<installed-skill-directory>/scripts/linkedin-tools.cjs" < request.json
```

For MCP, first check the bundled CLI:

```sh
node "<extracted-tools-directory>/cli.cjs" < request.json
```

In PowerShell, use `Get-Content -Raw -Encoding utf8 request.json | node "<script>"`
instead of stdin redirection. Expect `toolVersion` to be `0.1.0`, `tool` to
be `format_text`, and `result.text` to be exactly `ℎ𝑖 🌱 你好`.

For MCP, additionally verify the **host's** tool discovery and an actual tool
call after connecting. A directly launched `node mcp.cjs` waits for protocol
input; it does not print a success page or start an HTTP server. If the current
session cannot reload its MCP connections, report **configured; host connection
not yet verified** and give the exact reload/check step. Do not claim success
based solely on writing config or running the CLI.

Then try: “Convert a short Markdown draft to plain LinkedIn text, preserve its
URLs, audit it, and show me the result without publishing.” Review the final
text before manual publishing. No LinkedIn account connection is needed.

## Host documentation

- [Codex Skills](https://developers.openai.com/codex/skills/)
- [Codex MCP](https://developers.openai.com/codex/mcp/)
- [Claude Code Skills](https://code.claude.com/docs/en/skills)
- [Claude Code MCP](https://code.claude.com/docs/en/mcp)
- [Skills CLI options](https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-add)

These paths and commands were reviewed on 2026-12-07. Managed host policy can
restrict installation or local process execution; follow its documented setup.
