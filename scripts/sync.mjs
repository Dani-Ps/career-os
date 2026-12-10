import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { isExcludedName, resolveConfiguredPath } from "./lib/paths.mjs";

const execFileAsync = promisify(execFile);
const DEFAULT_VAULT_DIR = "vault";
const DEFAULT_SYNC_DIR = "08-Sync";
const DEFAULT_PULSE_BASENAME = "latest-pulse";
const DEFAULT_MAX_COMMITS = 8;
const DEFAULT_MAX_LINES = 45;
const DEFAULT_MAX_DEPTH = 1;
const COMMAND_TIMEOUT_MS = 5000;

async function defaultExec(cmd, args, cwd) {
  const { stdout } = await execFileAsync(cmd, args, {
    cwd,
    timeout: COMMAND_TIMEOUT_MS,
    maxBuffer: 1024 * 1024,
  });
  return stdout.trim();
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function assertSingleSegment(name, label, configPath) {
  if (!name || path.basename(name) !== name || name === "." || name === "..") {
    throw new Error(`Invalid ${label} "${name}" in ${configPath}`);
  }
}

/**
 * Inspect a single git repository read-only.
 */
async function syncGitRepo(entry, { rootDir, homeDir, exec }) {
  const repoPath = resolveConfiguredPath(rootDir, entry.path, homeDir);
  const maxCommits = Number.isInteger(entry.maxCommits) && entry.maxCommits > 0 ? entry.maxCommits : DEFAULT_MAX_COMMITS;
  const base = { name: entry.name || path.basename(repoPath), path: repoPath };

  if (!(await pathExists(repoPath))) {
    return { ...base, status: "missing", branch: null, commitCount: 0, recentCommits: [] };
  }

  try {
    await exec("git", ["rev-parse", "--is-inside-work-tree"], repoPath);
  } catch {
    return { ...base, status: "not_git", branch: null, commitCount: 0, recentCommits: [] };
  }

  let branch = "HEAD";
  let commitCount = 0;
  let recentCommits = [];

  try {
    branch = await exec("git", ["rev-parse", "--abbrev-ref", "HEAD"], repoPath);
  } catch {
    branch = "unborn";
  }

  try {
    const countRaw = await exec("git", ["rev-list", "--count", "HEAD"], repoPath);
    commitCount = Number.parseInt(countRaw, 10) || 0;
  } catch {
    commitCount = 0;
  }

  if (commitCount > 0) {
    try {
      const rawLog = await exec(
        "git",
        ["log", "-n", String(maxCommits), "--date=short", "--pretty=format:%h|%ad|%s"],
        repoPath,
      );
      recentCommits = rawLog
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [hash, date, ...subjectParts] = line.split("|");
          return { hash, date, subject: subjectParts.join("|") };
        });
    } catch {
      recentCommits = [];
    }
  }

  return { ...base, status: "ok", branch, commitCount, recentCommits };
}

/**
 * Read a bounded excerpt of a configured summary Markdown file.
 */
async function syncMarkdownFile(entry, { rootDir, homeDir }) {
  const filePath = resolveConfiguredPath(rootDir, entry.path, homeDir);
  const label = entry.label || path.basename(filePath);
  const maxLines = Number.isInteger(entry.maxLines) && entry.maxLines > 0 ? entry.maxLines : DEFAULT_MAX_LINES;

  if (isExcludedName(path.basename(filePath))) {
    return { label, path: filePath, status: "excluded", modifiedAt: null, excerpt: [] };
  }

  if (!(await pathExists(filePath))) {
    return { label, path: filePath, status: "missing", modifiedAt: null, excerpt: [] };
  }

  const stat = await fs.stat(filePath);
  const content = await fs.readFile(filePath, "utf8");
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0)
    .slice(0, maxLines);

  return {
    label,
    path: filePath,
    status: "ok",
    modifiedAt: stat.mtime.toISOString().slice(0, 10),
    excerpt: lines,
  };
}

async function listFolderShallow(dirPath, { maxDepth, currentDepth = 1, exclude = [], baseDir = dirPath }) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".") || isExcludedName(entry.name, exclude)) {
      continue;
    }
    const fullPath = path.join(dirPath, entry.name);
    const relPath = path.relative(baseDir, fullPath);
    const stat = await fs.stat(fullPath).catch(() => null);
    if (!stat) continue;

    items.push({
      name: relPath,
      kind: entry.isDirectory() ? "dir" : "file",
      modifiedAt: stat.mtime.toISOString().slice(0, 10),
    });

    if (entry.isDirectory() && currentDepth < maxDepth) {
      const children = await listFolderShallow(fullPath, {
        maxDepth,
        currentDepth: currentDepth + 1,
        exclude,
        baseDir,
      });
      items.push(...children);
    }
  }

  return items.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt) || a.name.localeCompare(b.name));
}

/**
 * List metadata (names and modified dates only) of a configured document folder.
 */
async function syncDocumentFolder(entry, { rootDir, homeDir }) {
  const folderPath = resolveConfiguredPath(rootDir, entry.path, homeDir);
  const label = entry.label || path.basename(folderPath);
  const maxDepth = Number.isInteger(entry.maxDepth) && entry.maxDepth > 0 ? entry.maxDepth : DEFAULT_MAX_DEPTH;
  const exclude = Array.isArray(entry.exclude) ? entry.exclude : [];

  if (!(await pathExists(folderPath))) {
    return { label, path: folderPath, status: "missing", entries: [] };
  }

  const entries = await listFolderShallow(folderPath, { maxDepth, exclude });
  return { label, path: folderPath, status: "ok", entries };
}

/**
 * Query recent Engram observations if enabled and available on PATH.
 */
async function syncEngram(engramConfig, { rootDir, exec }) {
  if (!engramConfig?.enabled || !Array.isArray(engramConfig.projects) || engramConfig.projects.length === 0) {
    return { enabled: false, projects: [] };
  }

  const query = typeof engramConfig.query === "string" && engramConfig.query.trim() ? engramConfig.query.trim() : "decision";
  const limit = Number.isInteger(engramConfig.limit) && engramConfig.limit > 0 ? engramConfig.limit : 8;
  const projects = [];

  for (const projectName of engramConfig.projects) {
    try {
      const output = await exec(
        "engram",
        ["search", query, "--project", projectName, "--limit", String(limit)],
        rootDir,
      );
      const previewLines = output
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .filter((line) => line.trim().length > 0 && !line.startsWith("Could not check for updates:"))
        .slice(0, 18);
      projects.push({ project: projectName, status: "ok", previewLines });
    } catch (err) {
      projects.push({
        project: projectName,
        status: "unavailable",
        error: err instanceof Error ? err.message : String(err),
        previewLines: [],
      });
    }
  }

  return { enabled: true, projects };
}

function renderPulseMarkdown(pulse) {
  const lines = [
    "# Synced Activity Pulse",
    "",
    `> Generated automatically at \`${pulse.generatedAt}\` from \`local/sources.json\` (read-only).`,
    "",
    "## 1. Git Repositories",
    "",
  ];

  if (pulse.gitRepos.length === 0) {
    lines.push("- *(no repositories configured)*", "");
  } else {
    for (const repo of pulse.gitRepos) {
      if (repo.status !== "ok") {
        lines.push(`- **${repo.name}** (${repo.status}): \`${repo.path}\``);
        continue;
      }
      lines.push(`### ${repo.name} (\`${repo.branch}\` · ${repo.commitCount} commits)`);
      if (repo.recentCommits.length === 0) {
        lines.push("- *(no commits yet)*");
      } else {
        for (const commit of repo.recentCommits) {
          lines.push(`- \`${commit.date}\` \`${commit.hash}\` ${commit.subject}`);
        }
      }
      lines.push("");
    }
  }

  lines.push("## 2. Linked Notes & Dashboards", "");
  if (pulse.markdownFiles.length === 0) {
    lines.push("- *(no linked notes)*", "");
  } else {
    for (const doc of pulse.markdownFiles) {
      if (doc.status !== "ok") {
        lines.push(`- **${doc.label}** (${doc.status}): \`${doc.path}\``);
        continue;
      }
      lines.push(`### ${doc.label} (modified ${doc.modifiedAt})`);
      for (const excerptLine of doc.excerpt.slice(0, 15)) {
        lines.push(`> ${excerptLine}`);
      }
      lines.push("");
    }
  }

  lines.push("## 3. Shallow Document Folder Index", "");
  if (pulse.documentFolders.length === 0) {
    lines.push("- *(no folders configured)*", "");
  } else {
    for (const folder of pulse.documentFolders) {
      lines.push(`### ${folder.label} (\`${folder.status}\`)`);
      if (folder.entries.length === 0) {
        lines.push("- *(no visible entries)*");
      } else {
        for (const item of folder.entries.slice(0, 35)) {
          lines.push(`- \`${item.modifiedAt}\` [${item.kind}] \`${item.name}\``);
        }
      }
      lines.push("");
    }
  }

  if (pulse.engram.enabled) {
    lines.push("## 4. Persistent Memory (Engram)", "");
    for (const proj of pulse.engram.projects) {
      lines.push(`### Project: \`${proj.project}\` (${proj.status})`);
      if (proj.status !== "ok") {
        lines.push(`- *(unavailable: ${proj.error})*`);
      } else if (proj.previewLines.length === 0) {
        lines.push("- *(no matching observations)*");
      } else {
        for (const line of proj.previewLines) {
          lines.push(`- ${line}`);
        }
      }
      lines.push("");
    }
  }

  return `${lines.join("\n")}\n`;
}

/**
 * Execute read-only sync from local/sources.json into <vault>/<syncDir>/.
 */
export async function runSync({
  rootDir = process.cwd(),
  configPath = path.join(rootDir, "local", "sources.json"),
  homeDir = os.homedir(),
  exec = defaultExec,
} = {}) {
  const rawConfig = await fs.readFile(configPath, "utf8");
  const config = JSON.parse(rawConfig);
  const vaultName = config.vaultDir || DEFAULT_VAULT_DIR;
  const syncDirName = config.syncDir || DEFAULT_SYNC_DIR;
  const pulseBasename = config.pulseBasename || DEFAULT_PULSE_BASENAME;

  assertSingleSegment(vaultName, "vaultDir", configPath);
  assertSingleSegment(syncDirName, "syncDir", configPath);
  assertSingleSegment(pulseBasename, "pulseBasename", configPath);

  const syncOutDir = path.join(rootDir, vaultName, syncDirName);
  await fs.mkdir(syncOutDir, { recursive: true });

  const gitRepos = await Promise.all(
    (config.gitRepos || []).map((entry) => syncGitRepo(entry, { rootDir, homeDir, exec })),
  );
  const markdownFiles = await Promise.all(
    (config.markdownFiles || []).map((entry) => syncMarkdownFile(entry, { rootDir, homeDir })),
  );
  const documentFolders = await Promise.all(
    (config.documentFolders || []).map((entry) => syncDocumentFolder(entry, { rootDir, homeDir })),
  );
  const engram = await syncEngram(config.engram, { rootDir, exec });

  const pulse = {
    generatedAt: new Date().toISOString(),
    gitRepos,
    markdownFiles,
    documentFolders,
    engram,
  };

  const mdPath = path.join(syncOutDir, `${pulseBasename}.md`);
  const jsonPath = path.join(syncOutDir, `${pulseBasename}.json`);
  await fs.writeFile(mdPath, renderPulseMarkdown(pulse), "utf8");
  await fs.writeFile(jsonPath, `${JSON.stringify(pulse, null, 2)}\n`, "utf8");

  return { mdPath, jsonPath, pulse };
}

function parseArgs(argv) {
  let configPath;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--config" && argv[i + 1]) {
      configPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { configPath };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { configPath } = parseArgs(process.argv.slice(2));
  const result = await runSync({ rootDir: process.cwd(), configPath });
  console.log(`Synced activity to ${result.mdPath}`);
}
