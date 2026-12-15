import { Command } from "commander";

import { CONFIG_HELP } from "./help";

export type DeployOptions = {
  dryRun: boolean;
  allowDirty: boolean;
  prune: boolean;
};

// Commander reads the arguments, shows --help, and rejects unknown options
// and extra arguments, so a typo such as --dryrun cannot become a real deploy.
// Call parse() on the result, then read it with deployOptions().
export function createProgram(): Command {
  return new Command()
    .name("yarn deploy")
    .description("Deploy the exported site in dist to the server over SSH.")
    .option(
      "--dry-run",
      "run the checks and build, show what the upload would change on the server, but upload nothing",
    )
    .option("--allow-dirty", "deploy even with uncommitted changes")
    .option(
      "--prune",
      "also list files on the server that are not in dist, and delete them after the upload if you confirm",
    )
    .allowExcessArguments(false)
    .showHelpAfterError("(use --help to see the options)")
    .addHelpText("after", CONFIG_HELP);
}

// The options from a parsed program, with every option off unless it was given.
export function deployOptions(program: Command): DeployOptions {
  const given = program.opts<Partial<DeployOptions>>();
  return {
    dryRun: given.dryRun ?? false,
    allowDirty: given.allowDirty ?? false,
    prune: given.prune ?? false,
  };
}
