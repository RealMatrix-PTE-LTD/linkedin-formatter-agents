import { build } from "esbuild";
import { mkdir, copyFile, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const result = await build({ absWorkingDir: root, entryPoints: ["agents/cli.ts", "agents/mcp.ts"], outdir: "build/agents", bundle: true, platform: "node", format: "cjs", target: "node20.19", outExtension: { ".js": ".cjs" }, metafile: true, logLevel: "warning" });
const packages = new Map();
for (const input of Object.keys(result.metafile.inputs).filter((file) => file.includes("node_modules/"))) {
  let directory = path.dirname(path.resolve(root, input));
  while (directory !== root && directory !== path.dirname(directory)) {
    try {
      const metadata = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
      if (metadata.name && metadata.version) {
        packages.set(`${metadata.name}@${metadata.version}`, { directory, metadata });
        break;
      }
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    directory = path.dirname(directory);
  }
}
const notices = [];
for (const [name, { directory, metadata }] of [...packages].sort(([a], [b]) => a.localeCompare(b))) {
  const licenseFiles = (await readdir(directory)).filter((file) => /^(licen[sc]e|copying|notice)(\.|$)/i.test(file)).sort();
  if (!licenseFiles.length) throw new Error(`Missing license text for bundled dependency ${name}`);
  const texts = await Promise.all(licenseFiles.map((file) => readFile(path.join(directory, file), "utf8")));
  notices.push(`${name}\nLicense: ${metadata.license ?? "See below"}\n\n${texts.join("\n\n")}`);
}
await writeFile(path.join(root, "build/agents/THIRD_PARTY_NOTICES.txt"), notices.join("\n\n====================\n\n") + "\n");
await copyFile(path.join(root, "agents/release/LICENSE"), path.join(root, "build/agents/LICENSE"));
const skill = path.join(root, "build/skills/linkedin-publishing");
await mkdir(path.join(skill, "scripts"), { recursive: true });
await copyFile(path.join(root, "skills/linkedin-publishing/SKILL.md"), path.join(skill, "SKILL.md"));
await copyFile(path.join(root, "build/agents/cli.cjs"), path.join(skill, "scripts/linkedin-tools.cjs"));
for (const file of ["LICENSE", "THIRD_PARTY_NOTICES.txt"]) await copyFile(path.join(root, "build/agents", file), path.join(skill, file));
process.stdout.write("Built standalone CLI, MCP and Skill with bundled dependency licenses.\n");
