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
