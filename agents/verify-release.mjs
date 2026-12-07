import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const release = JSON.parse(await readFile(path.join(root, "agents/release.json"), "utf8"));
const directory = path.resolve(process.argv[2] ?? path.join(root, `build/releases/v${release.version}`));
const temporary = await mkdtemp(path.join(os.tmpdir(), "linkedin-release-check-"));
const extraction = `import pathlib, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as archive:
    for info in archive.infolist():
        name = pathlib.PurePosixPath(info.filename)
        if name.is_absolute() or '..' in name.parts or (info.external_attr >> 16) & 0o170000 == 0o120000:
            raise ValueError('Invalid release member')
    archive.extractall(sys.argv[2])
`;
const runCLI = (entry, request) => {
  const response = spawnSync(process.execPath, [entry], { cwd: temporary, env: { ...process.env, NODE_PATH: "" }, input: JSON.stringify(request), encoding: "utf8", timeout: 15_000 });
  assert.equal(response.status, 0, response.stderr);
  assert.equal(response.stderr, "");
  return JSON.parse(response.stdout);
};
async function verifyManifest(folder) {
  const manifest = JSON.parse(await readFile(path.join(folder, "manifest.json"), "utf8"));
  assert.equal(manifest.version, release.version);
  const actual = [];
  async function visit(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const file = path.join(current, entry.name);
      if (entry.isDirectory()) await visit(file);
      else if (file !== path.join(folder, "manifest.json")) actual.push(path.relative(folder, file).split(path.sep).join("/"));
    }
  }
  await visit(folder);
  assert.deepEqual(manifest.files.map((file) => file.path).sort(), actual.sort());
  for (const file of manifest.files) {
    const bytes = await readFile(path.join(folder, file.path));
    assert.equal(bytes.length, file.bytes);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), file.sha256);
  }
}
try {
  const sums = (await readFile(path.join(directory, "SHA256SUMS"), "utf8")).trim().split("\n");
  assert.equal(sums.length, 2);
  for (const line of sums) {
    const [expected, filename] = line.split("  ");
    assert.ok(filename === `linkedin-formatter-agents-v${release.version}.zip` || filename === `linkedin-publishing-v${release.version}.zip`);
    const archive = path.join(directory, filename);
    assert.equal(createHash("sha256").update(await readFile(archive)).digest("hex"), expected);
    const result = spawnSync("python3", ["-c", extraction, archive, temporary], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
  }
  const tools = path.join(temporary, `linkedin-formatter-agents-v${release.version}`);
  const skill = path.join(temporary, "linkedin-publishing");
  for (const folder of [tools, skill, path.join(tools, "skills/linkedin-publishing")]) {
    await verifyManifest(folder);
    assert.ok((await readFile(path.join(folder, "LICENSE"), "utf8")).includes("MIT License"));
    assert.ok((await readFile(path.join(folder, "THIRD_PARTY_NOTICES.txt"), "utf8")).includes("marked@"));
  }
  const requests = [
    { tool: "format_text", arguments: { text: "hi 🌱 你好", action: { type: "font", style: "italic" } } },
    { tool: "audit_post", arguments: { text: "  draft\u200b  ", fixes: ["remove_hidden_spacing", "trim_edges"] } },
    { tool: "convert_markdown", arguments: { text: "- [x] First\n\n  Detail\n\n> Quoted\n\n[Guide](https://example.com/?a=1&amp;b=2)" } },
    { tool: "get_constraints", arguments: { field: "connection_note" } },
  ];
  const client = new Client({ name: "release-verification", version: "1.0.0" });
  const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(tools, "mcp.cjs")], cwd: temporary, env: { ...process.env, NODE_PATH: "" }, stderr: "pipe" });
  let stderr = "";
  transport.stderr?.on("data", (chunk) => { stderr += chunk.toString(); });
  try {
    await client.connect(transport);
    assert.equal((await client.listTools()).tools.length, 4);
    for (const request of requests) {
      const result = runCLI(path.join(tools, "cli.cjs"), request);
      assert.equal(result.toolVersion, release.version);
      assert.deepEqual(runCLI(path.join(skill, "scripts/linkedin-tools.cjs"), request), result);
      const response = await client.callTool({ name: request.tool, arguments: request.arguments });
      assert.ok(!response.isError);
      assert.deepEqual(response.structuredContent, result);
    }
  } finally {
    await client.close();
  }
  assert.equal(stderr, "");
  process.stdout.write("Release ZIP checksums, complete file manifests, licenses and isolated CLI/Skill/MCP execution verified.\n");
} finally {
  await rm(temporary, { recursive: true });
}
