import { spawnSync } from "node:child_process";

import prompts from "prompts";

import { DeployError } from "./DeployError";

// Run a fixed command string in cwd with its output shown. Never pass
// anything from outside in the command, it runs through a shell.
export function runStep(label: string, command: string, cwd: string): void {
  console.log(`\n> ${label}`);
  const result = spawnSync(command, { cwd, shell: true, stdio: "inherit" });
  if (result.status !== 0) {
    throw new DeployError(`"${label}" failed.`);
  }
}

export function hasUncommittedChanges(cwd: string): boolean {
  const result = spawnSync("git", ["status", "--porcelain"], {
    cwd,
    encoding: "utf8",
  });
  return result.stdout.trim() !== "";
}

// Ask a yes/no question, with no as the default.
export async function confirm(message: string): Promise<boolean> {
  const { answer } = await prompts({
    type: "confirm",
    name: "answer",
    message,
    initial: false,
  });
  if (answer === undefined) throw new DeployError("Cancelled.");
  return answer === true;
}

// Ask for a line of text. A secret is not shown as it is typed.
export async function ask(message: string, secret: boolean): Promise<string> {
  const { answer } = await prompts({
    type: secret ? "password" : "text",
    name: "answer",
    message,
  });
  if (answer === undefined) throw new DeployError("Cancelled.");
  return answer;
}
