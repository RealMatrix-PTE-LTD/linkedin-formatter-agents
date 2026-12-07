/**
 * @param {string} repository
 * @param {string} version
 * @param {string} cliVersion
 * @param {"codex" | "claude-code" | "other"} host
 */
export function skillInstallCommand(repository, version, cliVersion, host) {
  const source = `npx skills@${cliVersion} add ${repository}@v${version} --skill linkedin-publishing`;
  if (host === "other") return `${source} --list`;
  // The installer can enable --yes automatically in agent environments.
  // Check both shared and Claude destinations before invoking it.
  const guard = `node -e "const fs=require('node:fs'); if (['.agents/skills/linkedin-publishing','.claude/skills/linkedin-publishing'].some(p=>fs.lstatSync(p,{throwIfNoEntry:false}))) { console.error('Skill already exists. Use the install prompt to review it.'); process.exit(1); }"`;
  return `${guard} &&\n${source} --agent ${host} --copy`;
}
