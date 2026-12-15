import { CommanderError } from "commander";

import { createProgram, DeployOptions, deployOptions } from "./options";

// A program that throws instead of exiting, with its error output captured.
function testProgram() {
  const err: string[] = [];
  const program = createProgram()
    .exitOverride()
    .configureOutput({
      writeOut: () => undefined,
      writeErr: (text) => err.push(text),
    });
  return { program, err };
}

function parse(argv: string[]): DeployOptions {
  return deployOptions(testProgram().program.parse(argv, { from: "user" }));
}

describe("createProgram", () => {
  it("turns every option off when none are given", () => {
    expect(parse([])).toEqual({
      dryRun: false,
      allowDirty: false,
      prune: false,
    });
  });

  it("turns on the options given", () => {
    expect(parse(["--dry-run", "--allow-dirty", "--prune"])).toEqual({
      dryRun: true,
      allowDirty: true,
      prune: true,
    });
  });

  it("rejects a mistyped option instead of ignoring it", () => {
    const { program, err } = testProgram();
    expect(() => program.parse(["--dryrun"], { from: "user" })).toThrow(
      CommanderError,
    );
    expect(err.join("")).toContain("unknown option '--dryrun'");
  });
});
