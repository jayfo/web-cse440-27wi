export type StalePaths = {
  staleFiles: string[];
  staleDirectories: string[];
  keptCount: number;
};

export function hasStale({
  staleFiles,
  staleDirectories,
}: StalePaths): boolean {
  return staleFiles.length > 0 || staleDirectories.length > 0;
}

// The one question asked before anything changes on the server. When stale
// files were found (--prune), it says they will be deleted too.
export function uploadQuestion(target: string, stale?: StalePaths): string {
  if (stale === undefined || !hasStale(stale)) return `Upload to ${target}?`;
  return `Upload to ${target} and delete the ${stale.staleFiles.length} stale files and ${stale.staleDirectories.length} directories listed above?`;
}

// A keep entry matches that exact path and, for a directory, everything beneath it.
export function isKept(relativePath: string, keep: string[]): boolean {
  return keep.some((entry) => {
    const base = entry.replace(/\/+$/, "");
    return relativePath === base || relativePath.startsWith(`${base}/`);
  });
}

// listing is lines of "<type>\t<path relative to remotePath>" from find.
// Anything in the listing that is not in dist and not kept is stale.
export function classifyServerPaths(
  listing: string,
  distFiles: Set<string>,
  distDirectories: Set<string>,
  keep: string[],
): StalePaths {
  const staleFiles: string[] = [];
  const staleDirectories: string[] = [];
  let keptCount = 0;
  for (const line of listing.split("\n")) {
    const [type, relativePath] = line.split("\t");
    if (!type || !relativePath) continue;
    if (isKept(relativePath, keep)) {
      keptCount++;
    } else if (type === "d") {
      if (!distDirectories.has(relativePath))
        staleDirectories.push(relativePath);
    } else if (!distFiles.has(relativePath)) {
      staleFiles.push(relativePath);
    }
  }
  return { staleFiles, staleDirectories, keptCount };
}

// rmdir refuses a directory that still has anything in it, so go deepest first.
export function deepestFirst(directories: string[]): string[] {
  return [...directories].sort(
    (a, b) => b.split("/").length - a.split("/").length,
  );
}

// Lines to show the user: a summary, then the paths, capped at maxListed.
export function formatStaleReport(
  { staleFiles, staleDirectories }: StalePaths,
  maxListed = 200,
): string[] {
  const paths = [...staleFiles, ...staleDirectories.map((d) => `${d}/`)];
  const lines = [
    `On the server but not in dist: ${staleFiles.length} files, ${staleDirectories.length} directories`,
    ...paths.slice(0, maxListed).map((p) => `  ${p}`),
  ];
  if (paths.length > maxListed) {
    lines.push(`  ... and ${paths.length - maxListed} more`);
  }
  return lines;
}
