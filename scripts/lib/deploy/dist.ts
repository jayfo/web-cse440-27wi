import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { FileHashes } from "./changes";

export type DistPaths = { files: Set<string>; directories: Set<string> };

// Every file and directory under distPath, as "/"-separated relative paths.
export function listDist(distPath: string): DistPaths {
  const files = new Set<string>();
  const directories = new Set<string>();
  for (const entry of readdirSync(distPath, {
    recursive: true,
    withFileTypes: true,
  })) {
    const relativePath = path
      .relative(distPath, path.join(entry.parentPath, entry.name))
      .split(path.sep)
      .join("/");
    (entry.isDirectory() ? directories : files).add(relativePath);
  }
  return { files, directories };
}

// For uploadDir: send every directory (so each exists on the server) but only
// the files in paths, which are relative to distPath and "/"-separated.
export function uploadFilter(
  distPath: string,
  paths: Set<string>,
): (localPath: string, isDirectory: boolean) => boolean {
  return (localPath, isDirectory) =>
    isDirectory ||
    paths.has(path.relative(distPath, localPath).split(path.sep).join("/"));
}

// The SHA-256 of every file under distPath, by relative path.
export function hashDist(distPath: string): FileHashes {
  const hashes: FileHashes = new Map();
  listDist(distPath).files.forEach((relativePath) => {
    const contents = readFileSync(path.join(distPath, relativePath));
    hashes.set(
      relativePath,
      createHash("sha256").update(contents).digest("hex"),
    );
  });
  return hashes;
}
