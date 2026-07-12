import { access, readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
const skillRoot = resolve(repositoryRoot, "skill/add-character-visual-interactions");
const skillPath = resolve(skillRoot, "SKILL.md");
const agentPath = resolve(skillRoot, "agents/openai.yaml");

const skill = await readFile(skillPath, "utf8");
const frontmatterMatch = skill.match(/^---\n([\s\S]*?)\n---\n/);

if (!frontmatterMatch) throw new Error("SKILL.md must begin with YAML frontmatter.");

const topLevelKeys = [...frontmatterMatch[1].matchAll(/^([a-z_][a-z0-9_-]*):/gm)].map((match) => match[1]);
if (topLevelKeys.join(",") !== "name,description") {
  throw new Error(`SKILL.md frontmatter must contain only name and description; found ${topLevelKeys.join(", ")}.`);
}

const nameMatch = frontmatterMatch[1].match(/^name:\s*([a-z0-9-]+)$/m);
if (!nameMatch) throw new Error("Skill name is missing or is not lowercase hyphen-case.");
if (nameMatch[1] !== basename(skillRoot)) throw new Error("Skill folder name must match the frontmatter name.");

if (!/^description:\s*[|>]?\s*$/m.test(frontmatterMatch[1])) {
  throw new Error("Skill description is missing.");
}

const references = [
  "references/motion-core.md",
  "references/2d-layered.md",
  "references/3d-models.md",
  "references/framework-adapters.md",
  "references/checklist.md",
];

for (const reference of references) {
  if (!skill.includes(`\`${reference}\``)) throw new Error(`SKILL.md does not route to ${reference}.`);
  await access(resolve(skillRoot, reference));
}

const agent = await readFile(agentPath, "utf8");
if (!agent.includes(`$${nameMatch[1]}`)) throw new Error("agents/openai.yaml default prompt must name the Skill.");

const shortDescription = agent.match(/short_description:\s*"([^"]+)"/)?.[1];
if (!shortDescription || shortDescription.length < 25 || shortDescription.length > 64) {
  throw new Error("agents/openai.yaml short_description must be 25–64 characters.");
}

try {
  await access(resolve(skillRoot, "README.md"));
  throw new Error("The distributable Skill must not contain a README.md.");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

console.log("Skill package validation passed.");
