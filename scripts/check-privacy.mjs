import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const FORBIDDEN_PATH_PREFIXES = [
  "vault/",
  "Carrera-OS/",
  "local/",
  "profile/",
  ".career-local/",
  ".carrera-local/",
  ".claude/settings.local.json",
];

const ALLOWED_DOCUMENT_PATHS = new Set([
  "documents/README.md",
  "documents/cv/.gitkeep",
  "documents/linkedin/.gitkeep",
  "documents/projects/.gitkeep",
  "documents/notes/.gitkeep",
]);

const FORBIDDEN_EXTENSIONS = [".pem", ".key", ".db", ".db-wal", ".db-shm"];

const ALLOWED_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "users.noreply.github.com",
]);

const CONTENT_PATTERNS = [
  {
    name: "private_key",
    regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  },
  {
    name: "api_token",
    regex: /\b(?:gh[pous]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-(?:ant|proj)-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16})\b/,
  },
  {
    name: "local_home_path",
    regex: /\/(?:Users|home)\/(?!<)[a-zA-Z0-9_-]{2,}\//g,
  },
  {
    name: "phone_number",
    regex: /\+34[\s-]?\d{3}[\s-]?\d{2,3}[\s-]?\d{2,3}/g,
  },
];

function isForbiddenPath(relPath) {
  const normalized = relPath.replace(/\\/g, "/");
  if (FORBIDDEN_PATH_PREFIXES.some((prefix) => normalized === prefix.replace(/\/$/, "") || normalized.startsWith(prefix))) {
    return true;
  }
  if ((normalized === "documents" || normalized.startsWith("documents/")) && !ALLOWED_DOCUMENT_PATHS.has(normalized)) {
    return true;
  }
  const base = path.basename(normalized);
  if ((base === ".env" || base.startsWith(".env.")) && base !== ".env.example") {
    return true;
  }
  if (base.includes(".personal.") || base.includes(".private.")) {
    return true;
  }
  return FORBIDDEN_EXTENSIONS.some((ext) => base.endsWith(ext));
}

function scanTextForLeaks(relPath, content) {
  const findings = [];

  for (const rule of CONTENT_PATTERNS) {
    const match = content.match(rule.regex);
    if (match) {
      findings.push({ file: relPath, type: rule.name, sample: match[0] });
    }
  }

  const emailMatches = content.match(/\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g) || [];
  for (const email of emailMatches) {
    const domain = email.split("@")[1]?.toLowerCase() || "";
    if (!ALLOWED_EMAIL_DOMAINS.has(domain)) {
      findings.push({ file: relPath, type: "email_address", sample: email });
    }
  }

  return findings;
}

async function collectFilesFallback(rootDir, currentDir = rootDir) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  const results = [];
  const skipAnyDepth = new Set([".git", "node_modules"]);
  const skipRootDirs = new Set(["vault", "Carrera-OS", "local", "profile", ".career-local", ".carrera-local"]);
  const isRoot = currentDir === rootDir;

  for (const entry of entries) {
    if (entry.isDirectory() && (skipAnyDepth.has(entry.name) || (isRoot && skipRootDirs.has(entry.name)))) {
      continue;
    }
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFilesFallback(rootDir, full)));
    } else if (entry.isFile() || entry.isSymbolicLink()) {
      results.push(path.relative(rootDir, full).replace(/\\/g, "/"));
    }
  }

  return results;
}

async function listGitFiles(rootDir) {
  try {
    await fs.access(path.join(rootDir, ".git"));
  } catch {
    return collectFilesFallback(rootDir);
  }

  const trackedAndUntracked = await execFileAsync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd: rootDir },
  );
  const staged = await execFileAsync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"], {
    cwd: rootDir,
  }).catch(() => ({ stdout: "" }));

  const fileSet = new Set([
    ...trackedAndUntracked.stdout.split("\0").filter(Boolean),
    ...staged.stdout.split("\0").filter(Boolean),
  ]);
  return [...fileSet].sort();
}

/**
 * Audit repository paths and file contents for private workspace files or personal identifiers.
 */
export async function auditRepoPrivacy({
  rootDir = process.cwd(),
  files,
  readFileText = (rel) => fs.readFile(path.join(rootDir, rel), "utf8"),
} = {}) {
  const candidateFiles = files ?? (await listGitFiles(rootDir));
  const violations = [];

  for (const relPath of candidateFiles) {
    if (isForbiddenPath(relPath)) {
      violations.push({ file: relPath, type: "forbidden_path", sample: relPath });
      continue;
    }

    let text;
    try {
      const stat = await fs.lstat(path.join(rootDir, relPath)).catch(() => null);
      if (stat?.isSymbolicLink()) {
        continue;
      }
      text = await readFileText(relPath);
    } catch {
      continue;
    }

    // Avoid false positives in the privacy checker's own regex definitions.
    if (relPath === "scripts/check-privacy.mjs") {
      continue;
    }

    violations.push(...scanTextForLeaks(relPath, text));
  }

  return { ok: violations.length === 0, checkedFiles: candidateFiles.length, violations };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const report = await auditRepoPrivacy({ rootDir: process.cwd() });
  if (!report.ok) {
    console.error("Privacy audit FAILED:");
    for (const v of report.violations) {
      console.error(`- [${v.type}] ${v.file}: ${v.sample}`);
    }
    process.exit(1);
  }
  console.log(`Privacy audit OK (${report.checkedFiles} files checked).`);
}
