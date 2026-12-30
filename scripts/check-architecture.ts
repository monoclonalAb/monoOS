import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const SRC = join(ROOT, "src");

// Layer rank: lower layers may NEVER import from higher layers.
const LAYER_RANK: Record<string, number> = {
  types: 0,
  storage: 1,
  services: 2,
  screens: 3,
};

function walkTsFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith(".test.ts")) {
      results.push(full);
    }
  }
  return results;
}

function layerOf(filePath: string): string | null {
  const rel = relative(SRC, filePath);
  if (rel.startsWith("..")) return null;
  const top = rel.split("/")[0];
  return top in LAYER_RANK ? top : null;
}

const errors: string[] = [];

// 1. Enforce strict downward layer imports inside src/
const IMPORT_RE = /(?:import|export)\s+(?:type\s+)?[\s\S]*?from\s+["'](\.[^"']+)["']/g;

for (const file of walkTsFiles(SRC)) {
  const fromLayer = layerOf(file);
  if (!fromLayer) continue;

  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(IMPORT_RE)) {
    const spec = match[1];
    const resolved = resolve(dirname(file), spec);
    const toLayer = layerOf(resolved);
    if (!toLayer) continue;

    if (LAYER_RANK[toLayer] > LAYER_RANK[fromLayer]) {
      errors.push(
        `Layer violation in ${relative(ROOT, file)}: "${fromLayer}" cannot import from "${toLayer}" (${spec}). Move shared types down to src/types/ or invert the dependency.`
      );
    }
  }
}

// 2. Verify every local markdown file referenced in AGENTS.md exists
const agentsPath = join(ROOT, "AGENTS.md");
if (existsSync(agentsPath)) {
  const agents = readFileSync(agentsPath, "utf8");
  for (const match of agents.matchAll(/`([a-zA-Z0-9_./-]+\.md)`/g)) {
    const docPath = match[1];
    if (!existsSync(join(ROOT, docPath))) {
      errors.push(
        `Broken doc link in AGENTS.md: "${docPath}" does not exist. Update AGENTS.md or restore the file.`
      );
    }
  }
}

if (errors.length > 0) {
  console.error("Architecture check failed:\n");
  for (const err of errors) console.error(`- ${err}`);
  process.exit(1);
}

console.log("Architecture check passed.");
