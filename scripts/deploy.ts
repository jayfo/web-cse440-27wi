import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { courseData } from "../src/data/CourseData";
import { loadConfig } from "./lib/deploy/config";
import { DeployError } from "./lib/deploy/DeployError";
import {
  ask,
  confirm,
  hasUncommittedChanges,
  runStep,
} from "./lib/deploy/local";
import { createProgram, deployOptions } from "./lib/deploy/options";
import { previewServer } from "./lib/deploy/preview";
import { assertPrunable, pruneServer } from "./lib/deploy/prune";
import {
  assertBasePathMatches,
  basePathFromEnv,
  quarterSlug,
} from "./lib/deploy/quarter";
import { connect, disconnect, upload, userAtHost } from "./lib/deploy/remote";
import { uploadQuestion } from "./lib/deploy/stalePaths";

// Deploy the exported site in `dist` to a server over SSH.
// Run `yarn deploy --help` for the options and the config file.
// The steps are in scripts/lib/deploy.

const ROOT = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(ROOT, "scripts", "deploy.config.json");
const ENV_PRODUCTION_PATH = path.join(ROOT, ".env.production");
const DIST_PATH = path.join(ROOT, "dist");

async function deploy(): Promise<void> {
  const { dryRun, allowDirty, prune } = deployOptions(createProgram().parse());

  console.log(
    `Deploying ${courseData.quarterName}${dryRun ? " (dry run)" : ""}`,
  );

  // Checks that cost nothing, before any slow step.
  const config = loadConfig(CONFIG_PATH);
  const slug = quarterSlug(courseData.quarterName);
  assertBasePathMatches(
    basePathFromEnv(readFileSync(ENV_PRODUCTION_PATH, "utf8")),
    slug,
  );
  if (prune) assertPrunable(config.remotePath, slug);
  if (hasUncommittedChanges(ROOT) && !allowDirty) {
    throw new DeployError(
      "Uncommitted changes. Commit them, or pass --allow-dirty.",
    );
  }

  // Connect first, so a wrong password or host key stops the deploy
  // before the build. One connection is used for everything below.
  const session = await connect(config, ask);
  try {
    // Build.
    runStep("Type-check", "yarn tsc --noEmit", ROOT);
    runStep("Unit tests", "yarn test", ROOT);
    runStep("Export site", "yarn export", ROOT);
    if (!existsSync(path.join(DIST_PATH, "index.html"))) {
      throw new DeployError("dist/index.html not found after the export.");
    }

    // Preview, with read-only commands on the server. A dry run stops here.
    const { toUpload, stale } = await previewServer(
      session,
      config,
      DIST_PATH,
      prune,
    );

    // Upload.
    console.log(`\nUpload: dist to ${userAtHost(config)}:${config.remotePath}`);
    if (!prune) {
      console.log(
        "Files removed from the site are not deleted from the server. Use --prune to review them.",
      );
    }
    if (dryRun) {
      console.log("\nDry run, nothing uploaded.");
      return;
    }
    // The only question asked. With --prune it covers the deletions listed.
    if (!(await confirm(uploadQuestion(userAtHost(config), stale)))) {
      throw new DeployError("Not confirmed.");
    }
    await upload(session, DIST_PATH, config, toUpload);
    console.log("\nDeployed.");

    if (stale) await pruneServer(session, config, slug, stale);
  } finally {
    await disconnect(session);
  }
}

deploy().catch((error) => {
  if (error instanceof DeployError) {
    console.error(`\nDeploy stopped: ${error.message}`);
    process.exit(1);
  }
  throw error;
});
