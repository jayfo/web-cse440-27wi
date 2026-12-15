import { compareFiles, formatChangeReport } from "./changes";
import { DeployConfig } from "./config";
import { hashDist } from "./dist";
import { findStale } from "./prune";
import { hashRemote, RemoteSession } from "./remote";
import { formatStaleReport, hasStale, StalePaths } from "./stalePaths";

// Show what uploading distPath would do to the server, using only read-only
// commands on it. With prune, also show what would be deleted, and return it
// so that exactly those paths can be deleted after the user confirms.
export async function previewServer(
  session: RemoteSession,
  config: DeployConfig,
  distPath: string,
  prune: boolean,
): Promise<StalePaths | undefined> {
  console.log(`\n> Compare dist with ${config.remotePath} on the server`);
  const changes = compareFiles(
    hashDist(distPath),
    await hashRemote(session, config),
  );
  formatChangeReport(changes).forEach((line) => console.log(line));

  if (!prune) return undefined;
  const stale = await findStale(session, config, distPath);
  console.log(`\nKept by the keep list: ${stale.keptCount}`);
  if (!hasStale(stale)) {
    console.log("--prune found no stale files on the server.");
  } else {
    console.log("--prune will delete these after the upload:");
    formatStaleReport(stale).forEach((line) => console.log(line));
  }
  return stale;
}
