// A problem that should stop a deploy and be shown to the user as a message
// (not a stack trace). Library code throws it instead of exiting the process.
export class DeployError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeployError";
  }
}
