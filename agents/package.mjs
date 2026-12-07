import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const release = JSON.parse(await readFile(path.join(root, "agents/release.json"), "utf8"));
const base = `linkedin-formatter-agents-v${release.version}`;
const output = path.join(root, `build/releases/v${release.version}`);
const tools = path.join(output, base);
await mkdir(tools, { recursive: true });
await cp(path.join(root, "build/agents"), tools, { recursive: true });
await cp(path.join(root, "build/skills"), path.join(tools, "skills"), { recursive: true });
await cp(path.join(root, "examples"), path.join(tools, "examples"), { recursive: true });
const render = (text) => text.replaceAll("{{VERSION}}", release.version).replaceAll("{{REPOSITORY}}", release.repository);
await writeFile(path.join(tools, "README.md"), render(await readFile(path.join(root, "agents/release/README.md.tpl"), "utf8")));
await writeFile(path.join(output, "RELEASE_NOTES.md"), render(await readFile(path.join(root, "agents/release/NOTES.md"), "utf8")));

async function manifest(directory) {
  const files = [];
  async function visit(current) {
    for (const entry of (await readdir(current, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = path.join(current, entry.name);
      if (entry.isSymbolicLink()) throw new Error("Release inputs must not contain symlinks");
      if (entry.isDirectory()) await visit(file);
      else if (file !== path.join(directory, "manifest.json")) {
        const data = await readFile(file);
        files.push({ path: path.relative(directory, file).split(path.sep).join("/"), bytes: data.length, sha256: createHash("sha256").update(data).digest("hex") });
      }
    }
  }
  await visit(directory);
  await writeFile(path.join(directory, "manifest.json"), JSON.stringify({ version: release.version, node: release.node, files }, null, 2) + "\n");
}
await manifest(path.join(tools, "skills/linkedin-publishing"));
await manifest(tools);
const script = `import pathlib, sys, zipfile
source, target = map(pathlib.Path, sys.argv[1:])
with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for file in sorted(source.rglob('*')):
        if file.is_file():
            info = zipfile.ZipInfo(str(pathlib.PurePosixPath(source.name, *file.relative_to(source).parts)), (1980, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, file.read_bytes())
`;
const archives = [[tools, `${base}.zip`], [path.join(tools, "skills/linkedin-publishing"), `linkedin-publishing-v${release.version}.zip`]];
const sums = [];
for (const [directory, filename] of archives) {
  const result = spawnSync("python3", ["-c", script, directory, path.join(output, filename)], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`ZIP creation failed: ${result.stderr}`);
  sums.push(`${createHash("sha256").update(await readFile(path.join(output, filename))).digest("hex")}  ${filename}`);
}
await writeFile(path.join(output, "SHA256SUMS"), sums.join("\n") + "\n");
process.stdout.write(`Packaged tools, Skill, manifests and checksums in ${output}.\n`);
