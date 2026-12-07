import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const request = { tool: "format_text", arguments: { text: "hi 🌱 你好", action: { type: "font", style: "italic" } } };
const runCLI = (entry, input) => spawnSync(process.execPath, [entry], { input: JSON.stringify(input), encoding: "utf8", timeout: 15_000, maxBuffer: 2_000_000 });
const cli = runCLI(path.join(root, "build/agents/cli.cjs"), request);
assert.equal(cli.status, 0, cli.stderr);
assert.equal(cli.stderr, "");
const result = JSON.parse(cli.stdout);
assert.equal(result.result.text, "ℎ𝑖 🌱 你好");
const markdownRequest = { tool: "convert_markdown", arguments: { text: "- [x] First\n\n  Detail\n\n- [ ] Next\n\n> Quoted\n\n[Guide](https://example.com/?a=1&amp;b=2)", mode: "plain" } };
const markdownCLI = runCLI(path.join(root, "build/agents/cli.cjs"), markdownRequest);
assert.equal(markdownCLI.status, 0, markdownCLI.stderr);
assert.equal(markdownCLI.stderr, "");
const markdownResult = JSON.parse(markdownCLI.stdout);
assert.equal(markdownResult.result.text, "• [x] First\n  \n  Detail\n\n• [ ] Next\n\n> Quoted\n\nGuide (https://example.com/?a=1&b=2)");
for (const invalid of [{ tool: "unknown", arguments: {} }, { tool: "audit_post", arguments: { text: "x".repeat(100_001) } }]) {
  const response = runCLI(path.join(root, "build/agents/cli.cjs"), invalid);
  assert.equal(response.status, 1);
  assert.equal(response.stdout, "");
  assert.ok(response.stderr.includes("Invalid request"));
  assert.ok(!response.stderr.includes("x".repeat(100)));
}
for (const input of ['{"private_draft":"do not echo this"', " ".repeat(524_289)]) {
  const response = spawnSync(process.execPath, [path.join(root, "build/agents/cli.cjs")], { input, encoding: "utf8", timeout: 15_000 });
  assert.equal(response.status, 1);
  assert.equal(response.stdout, "");
  assert.ok(response.stderr.includes("Invalid request"));
  assert.ok(!response.stderr.includes("do not echo this"));
}

const temp = await mkdtemp(path.join(os.tmpdir(), "linkedin-skill-check-"));
try {
  await cp(path.join(root, "build/skills/linkedin-publishing"), temp, { recursive: true });
  const standalone = runCLI(path.join(temp, "scripts/linkedin-tools.cjs"), request);
  assert.equal(standalone.status, 0, standalone.stderr);
  assert.deepEqual(JSON.parse(standalone.stdout), result);
  const standaloneMarkdown = runCLI(path.join(temp, "scripts/linkedin-tools.cjs"), markdownRequest);
  assert.equal(standaloneMarkdown.status, 0, standaloneMarkdown.stderr);
  assert.deepEqual(JSON.parse(standaloneMarkdown.stdout), markdownResult);
} finally {
  await rm(temp, { recursive: true });
}

const runtime = await mkdtemp(path.join(os.tmpdir(), "linkedin-mcp-check-"));
await cp(path.join(root, "build/agents"), runtime, { recursive: true });
const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(runtime, "mcp.cjs")], cwd: runtime, env: { ...process.env, NODE_PATH: "" }, stderr: "pipe" });
let stderr = "";
transport.stderr?.on("data", (chunk) => { stderr += chunk.toString(); });
const client = new Client({ name: "linkedinformatter-verification", version: "1.0.0" });
try {
  await client.connect(transport);
  const tools = await client.listTools();
  assert.deepEqual(tools.tools.map((tool) => tool.name).sort(), ["audit_post", "convert_markdown", "format_text", "get_constraints"]);
  assert.ok(tools.tools.every((tool) => tool.outputSchema));
  const response = await client.callTool({ name: request.tool, arguments: request.arguments });
  assert.ok(!response.isError, JSON.stringify(response));
  assert.deepEqual(response.structuredContent, result);
  const markdown = await client.callTool({ name: markdownRequest.tool, arguments: markdownRequest.arguments });
  assert.ok(!markdown.isError, JSON.stringify(markdown));
  assert.deepEqual(markdown.structuredContent, markdownResult);
  for (const input of [{ tool: "audit_post", arguments: { text: "  Draft 🌱\u200b  ", fixes: ["remove_hidden_spacing", "trim_edges"] } }, { tool: "get_constraints", arguments: { field: "connection_note" } }]) {
    const cliResponse = runCLI(path.join(root, "build/agents/cli.cjs"), input);
    assert.equal(cliResponse.status, 0, cliResponse.stderr);
    const mcpResponse = await client.callTool({ name: input.tool, arguments: input.arguments });
    assert.ok(!mcpResponse.isError, JSON.stringify(mcpResponse));
    assert.deepEqual(mcpResponse.structuredContent, JSON.parse(cliResponse.stdout));
  }
  const invalid = await client.callTool({ name: "format_text", arguments: { text: "a", action: { type: "unknown" } } });
  assert.equal(invalid.isError, true);
} finally {
  await client.close();
  await rm(runtime, { recursive: true });
}
assert.equal(stderr, "");
process.stdout.write("CLI, standalone Skill, MCP discovery, structured output, parity and invalid requests verified.\n");
