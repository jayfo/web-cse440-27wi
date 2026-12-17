import path from "node:path";

import { DeployConfig } from "./config";
import { DeployError } from "./DeployError";
import { listDist } from "./dist";
import {
  listRemote,
  RemoteSession,
  removeRemoteDirectories,
  removeRemoteFiles,
} from "./remote";
import {
  classifyServerPaths,
  deepestFirst,
  hasStale,
  StalePaths,
} from "./stalePaths";

// Never prune anything but this quarter's folder, so a mistyped
// remotePath cannot reach other quarters.
export function assertPrunable(remotePath: string, slug: string): void {
  if (path.posix.basename(remotePath) !== slug) {
    throw new DeployError(
      `--prune requires remotePath to end in "/${slug}", but it is "${remotePath}".`,
    );
  }
}

// What is on the server but not in dist and not kept. Read-only.
export async function findStale(
  session: RemoteSession,
  config: DeployConfig,
  distPath: string,
): Promise<StalePaths> {
  const { files, directories } = listDist(distPath);
  return classifyServerPaths(
    await listRemote(session, config),
    files,
    directories,
    config.keep,
  );
}

// Delete exactly the stale paths the user was shown and agreed to. This does
// not ask again and does not list again, so nothing else can be deleted.
export async function pruneServer(
  session: RemoteSession,
  config: DeployConfig,
  slug: string,
  stale: StalePaths,
): Promise<void> {
  assertPrunable(config.remotePath, slug);
  if (!hasStale(stale)) return;

  console.log(`\n> Delete stale files in ${config.remotePath}`);
  const filesRemoved = await removeRemoteFiles(
    session,
    config,
    stale.staleFiles,
  );
  const directoriesRemoved = await removeRemoteDirectories(
    session,
    config,
    deepestFirst(stale.staleDirectories),
  );
  console.log(
    filesRemoved && directoriesRemoved
      ? "Stale files deleted."
      : "Some paths could not be deleted, see messages above.",
  );
}
