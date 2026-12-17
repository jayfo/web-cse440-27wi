import { count } from "./plural";

// Maps from a path relative to the site's root to the SHA-256 of its contents.
export type FileHashes = Map<string, string>;

// The files that must be sent: new ones, and ones whose contents differ.
export function filesToUpload({ added, changed }: FileChanges): Set<string> {
  return new Set(added.concat(changed));
}

export type FileChanges = {
  added: string[];
  changed: string[];
  unchanged: number;
};

// The paths and hashes in the output of `sha256sum`, whose lines look like
// "<64 hex digits>  <path>". Only paths under remotePath are kept, relative to it.
export function parseHashes(output: string, remotePath: string): FileHashes {
  const hashes: FileHashes = new Map();
  const prefix = `${remotePath}/`;
  for (const line of output.split("\n")) {
    const match = /^([0-9a-f]{64}) [ *](.+)$/.exec(line);
    if (match && match[2].startsWith(prefix)) {
      hashes.set(match[2].slice(prefix.length), match[1]);
    }
  }
  return hashes;
}

// What uploading local would do to remote: files the server lacks are added,
// files with different contents are overwritten, the rest are identical
// and are not sent.
export function compareFiles(
  local: FileHashes,
  remote: FileHashes,
): FileChanges {
  const added: string[] = [];
  const changed: string[] = [];
  let unchanged = 0;
  local.forEach((hash, relativePath) => {
    const remoteHash = remote.get(relativePath);
    if (remoteHash === undefined) {
      added.push(relativePath);
    } else if (remoteHash !== hash) {
      changed.push(relativePath);
    } else {
      unchanged++;
    }
  });
  return { added: added.sort(), changed: changed.sort(), unchanged };
}

function listLines(heading: string, paths: string[], maxListed: number) {
  if (paths.length === 0) return [];
  return [
    "",
    `${heading} (${paths.length}):`,
    ...paths.slice(0, maxListed).map((p) => `  ${p}`),
    ...(paths.length > maxListed
      ? [`  ... and ${paths.length - maxListed} more`]
      : []),
  ];
}

// Lines to show the user: a summary, then the new and the overwritten files.
export function formatChangeReport(
  { added, changed, unchanged }: FileChanges,
  maxListed = 200,
): string[] {
  return [
    `Upload would add ${count(added.length, "file")}, overwrite ${changed.length} with new contents, and skip ${unchanged} that ${unchanged === 1 ? "is" : "are"} identical.`,
    ...listLines("New files", added, maxListed),
    ...listLines("Overwritten with new contents", changed, maxListed),
  ];
}
