import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";
import { promisify } from "node:util";
import { auditRepoPrivacy } from "../scripts/check-privacy.mjs";
import { runInit } from "../scripts/init.mjs";
import { expandHome, isExcludedName } from "../scripts/lib/paths.mjs";
import { runSync } from "../scripts/sync.mjs";

const execFileAsync = promisify(execFile);
const tempDirs = [];

async function makeTempDir(prefix) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    await fs.rm(dir, { recursive: true, force: true });
  }
});

describe("paths helpers", () => {
  it("expands ~ safely and filters secret patterns", () => {
    const fakeHome = ["", "home", "alice"].join("/");
    assert.equal(expandHome("~/Documents", fakeHome), `${fakeHome}/Documents`);
    assert.equal(isExcludedName(".env.production"), true);
    assert.equal(isExcludedName("secret.pem"), true);
    assert.equal(isExcludedName("Public-Notes.md"), false);
    assert.equal(isExcludedName("private-draft.txt", ["*draft*"]), true);
  });
});

describe("runInit", () => {
  it("scaffolds vault and local config without overwriting existing files", async () => {
    const repoDir = await makeTempDir("career-os-init-");
    await fs.mkdir(path.join(repoDir, "templates", "vault", "01-Profile"), { recursive: true });
    await fs.writeFile(path.join(repoDir, "templates", "vault", "00-Home.md"), "# Template\n", "utf8");
    await fs.writeFile(path.join(repoDir, "templates", "vault", "01-Profile", "Notes.md"), "# Notes\n", "utf8");
    await fs.writeFile(
      path.join(repoDir, "templates", "sources.example.json"),
      JSON.stringify({ vaultDir: "vault", gitRepos: [], markdownFiles: [], documentFolders: [] }),
      "utf8",
    );

    const first = await runInit({ rootDir: repoDir, vaultDir: "vault" });
    assert.equal(first.createdConfig, true);
    assert.equal(first.createdFiles.length, 2);

    await fs.writeFile(path.join(repoDir, "vault", "00-Home.md"), "# User Edited\n", "utf8");
    const second = await runInit({ rootDir: repoDir, vaultDir: "vault" });
    assert.equal(second.createdConfig, false);
    assert.equal(second.skippedFiles.includes("00-Home.md"), true);

    const preserved = await fs.readFile(path.join(repoDir, "vault", "00-Home.md"), "utf8");
    assert.equal(preserved, "# User Edited\n");

    const docsStat = await fs.stat(path.join(repoDir, "documents", "cv"));
    assert.equal(docsStat.isDirectory(), true);
  });
});

describe("runSync", () => {
  it("indexes git commits, bounded markdown notes, and shallow document metadata while skipping secrets", async () => {
    const sandbox = await makeTempDir("career-os-sync-");
    const workspaceDir = path.join(sandbox, "workspace");
    const sampleRepo = path.join(sandbox, "sample-repo");
    const docsDir = path.join(sandbox, "docs");

    await fs.mkdir(workspaceDir, { recursive: true });
    await fs.mkdir(sampleRepo, { recursive: true });
    await fs.mkdir(docsDir, { recursive: true });

    await execFileAsync("git", ["init"], { cwd: sampleRepo });
    await execFileAsync("git", ["config", "user.name", "Test"], { cwd: sampleRepo });
    await execFileAsync("git", ["config", "user.email", "test@example.com"], { cwd: sampleRepo });
    await fs.writeFile(path.join(sampleRepo, "README.md"), "# Sample\n", "utf8");
    await execFileAsync("git", ["add", "README.md"], { cwd: sampleRepo });
    await execFileAsync("git", ["commit", "-m", "feat: initial sample"], { cwd: sampleRepo });

    await fs.writeFile(path.join(sampleRepo, "STATUS.md"), "# Status\nAll systems on track\n", "utf8");
    await fs.writeFile(path.join(docsDir, "Resume-2026.pdf"), "binary", "utf8");
    await fs.writeFile(path.join(docsDir, "do-not-read-token.txt"), "secret", "utf8");

    const configPath = path.join(workspaceDir, "sources.json");
    await fs.writeFile(
      configPath,
      JSON.stringify({
        vaultDir: "vault",
        gitRepos: [{ name: "sample", path: sampleRepo, maxCommits: 5 }],
        markdownFiles: [{ label: "Status", path: path.join(sampleRepo, "STATUS.md"), maxLines: 10 }],
        documentFolders: [{ label: "Docs", path: docsDir, maxDepth: 1, exclude: ["*token*"] }],
        engram: { enabled: false, projects: [] },
      }),
      "utf8",
    );

    const result = await runSync({ rootDir: workspaceDir, configPath });
    assert.equal(result.pulse.gitRepos[0].status, "ok");
    assert.equal(result.pulse.gitRepos[0].commitCount, 1);
    assert.equal(result.pulse.gitRepos[0].recentCommits[0].subject, "feat: initial sample");
    assert.equal(result.pulse.markdownFiles[0].excerpt[1], "All systems on track");

    const docNames = result.pulse.documentFolders[0].entries.map((e) => e.name);
    assert.deepEqual(docNames, ["Resume-2026.pdf"]);

    const md = await fs.readFile(result.mdPath, "utf8");
    assert.match(md, /feat: initial sample/);
    assert.doesNotMatch(md, /do-not-read-token/);
  });
});

describe("auditRepoPrivacy", () => {
  it("passes clean open-source files and flags private paths, dropped documents, emails, and home paths", async () => {
    const clean = await auditRepoPrivacy({
      files: [
        "README.md",
        "agents/career-orchestrator.md",
        "documents/README.md",
        "documents/cv/.gitkeep",
      ],
      readFileText: async () => "Use path /Users/<user>/dev and email user@example.com\n",
    });
    assert.equal(clean.ok, true);

    const fakeEmail = ["realperson", "gmail.com"].join("@");
    const fakePath = ["", "Users", "alice", "dev", "secret"].join("/");
    const leaked = await auditRepoPrivacy({
      files: ["vault/00-Home.md", "documents/cv/resume.pdf", "README.md", "SETUP.md"],
      readFileText: async (file) => {
        if (file === "README.md") return `Contact me at ${fakeEmail}`;
        if (file === "SETUP.md") return `Path is ${fakePath}`;
        return "";
      },
    });
    assert.equal(leaked.ok, false);
    assert.deepEqual(
      leaked.violations.map((v) => v.type),
      ["forbidden_path", "forbidden_path", "email_address", "local_home_path"],
    );
  });
});
