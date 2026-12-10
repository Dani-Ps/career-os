import os from "node:os";
import path from "node:path";

const DEFAULT_SECRET_PATTERNS = [
  ".DS_Store",
  ".git",
  ".stfolder",
  ".stignore",
  "node_modules",
  ".env",
  ".env.*",
  "*.pem",
  "*.key",
  "*.db",
  "*.db-*",
];

/**
 * Expand a leading "~" segment to the user's home directory.
 */
export function expandHome(rawPath, homeDir = os.homedir()) {
  if (rawPath === "~") return homeDir;
  if (rawPath.startsWith("~/") || rawPath.startsWith("~\\")) {
    return path.join(homeDir, rawPath.slice(2));
  }
  return rawPath;
}

/**
 * Resolve a configured path relative to rootDir after home expansion.
 */
export function resolveConfiguredPath(rootDir, rawPath, homeDir = os.homedir()) {
  const expanded = expandHome(rawPath, homeDir);
  return path.isAbsolute(expanded) ? path.normalize(expanded) : path.resolve(rootDir, expanded);
}

/**
 * Convert a simple glob pattern (* and ?) into an anchored case-insensitive RegExp.
 */
export function globToRegExp(pattern) {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  const regexBody = escaped.replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp(`^${regexBody}$`, "i");
}

/**
 * Return true when a file/folder name matches built-in secret filters or user exclude globs.
 */
export function isExcludedName(name, extraPatterns = []) {
  const allPatterns = [...DEFAULT_SECRET_PATTERNS, ...extraPatterns];
  return allPatterns.some((pattern) => globToRegExp(pattern).test(name));
}
