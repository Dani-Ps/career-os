import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_VAULT_DIR = "vault";
const DOCUMENT_SUBFOLDERS = ["cv", "linkedin", "projects", "notes"];

/**
 * Recursively copy template files without overwriting existing user data unless overwrite is true.
 */
async function copyDirectorySafe(srcDir, dstDir, { overwrite = false, rootDst = dstDir } = {}) {
  await fs.mkdir(dstDir, { recursive: true });
  const entries = await fs.readdir(srcDir, { withFileTypes: true });
  const created = [];
  const skipped = [];

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);

    if (entry.isDirectory()) {
      const nested = await copyDirectorySafe(srcPath, dstPath, { overwrite, rootDst });
      created.push(...nested.created);
      skipped.push(...nested.skipped);
      continue;
    }

    const rel = path.relative(rootDst, dstPath);
    if (!overwrite) {
      try {
        await fs.access(dstPath);
        skipped.push(rel);
        continue;
      } catch {
        // File does not exist yet; proceed with creation.
      }
    }

    await fs.copyFile(srcPath, dstPath);
    created.push(rel);
  }

  return { created, skipped };
}

/**
 * Initialize a private local vault, document drop folders, and local/sources.json from public templates.
 */
export async function runInit({
  rootDir = process.cwd(),
  vaultDir = DEFAULT_VAULT_DIR,
  overwrite = false,
} = {}) {
  if (!vaultDir || path.basename(vaultDir) !== vaultDir || vaultDir === "." || vaultDir === "..") {
    throw new Error(`Invalid vault directory name "${vaultDir}". Use a single folder name such as "vault".`);
  }

  const vaultTemplateDir = path.join(rootDir, "templates", "vault");
  const targetVaultDir = path.join(rootDir, vaultDir);
  const vaultResult = await copyDirectorySafe(vaultTemplateDir, targetVaultDir, {
    overwrite,
    rootDst: targetVaultDir,
  });

  await Promise.all(
    DOCUMENT_SUBFOLDERS.map((sub) => fs.mkdir(path.join(rootDir, "documents", sub), { recursive: true })),
  );

  const localDir = path.join(rootDir, "local");
  const sourcesPath = path.join(localDir, "sources.json");
  const examplePath = path.join(rootDir, "templates", "sources.example.json");
  await fs.mkdir(localDir, { recursive: true });

  let createdConfig = false;
  let configExists = false;
  try {
    await fs.access(sourcesPath);
    configExists = true;
  } catch {
    configExists = false;
  }

  if (overwrite || !configExists) {
    const rawExample = await fs.readFile(examplePath, "utf8");
    const parsed = JSON.parse(rawExample);
    parsed.vaultDir = vaultDir;
    await fs.writeFile(sourcesPath, `${JSON.stringify(parsed, null, 2)}\n`, "utf8");
    createdConfig = true;
  }

  return {
    vaultDir: targetVaultDir,
    sourcesPath,
    createdConfig,
    createdFiles: vaultResult.created,
    skippedFiles: vaultResult.skipped,
  };
}

function parseArgs(argv) {
  let vaultDir = DEFAULT_VAULT_DIR;
  let overwrite = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--vault" && argv[i + 1]) {
      vaultDir = argv[i + 1];
      i += 1;
    } else if (argv[i] === "--force") {
      overwrite = true;
    }
  }
  return { vaultDir, overwrite };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { vaultDir, overwrite } = parseArgs(process.argv.slice(2));
  const result = await runInit({ rootDir: process.cwd(), vaultDir, overwrite });
  console.log(`Initialized vault: ${result.vaultDir}`);
  console.log(`Created vault files: ${result.createdFiles.length}, skipped existing: ${result.skippedFiles.length}`);
  console.log(`Config: ${result.sourcesPath} (${result.createdConfig ? "created" : "kept existing"})`);
}
