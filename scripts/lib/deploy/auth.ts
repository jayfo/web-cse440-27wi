export type LoginMethod = "none" | "password" | "keyboard-interactive";

// Which login method to try next, or false to stop. Each wrong password is a
// failed login to the server, and servers may lock an account after a few,
// so the password is sent once, not once per method the library knows.
// offered is null on the first call, before the server has listed methods.
//
// Keyboard-interactive is the way to answer extra questions, such as a
// one-time code, so it is used when the server has no password method or
// when the password was accepted as a first step (partialSuccess).
export function nextLoginMethod(
  offered: string[] | null,
  partialSuccess: boolean | null,
  tried: string[],
): LoginMethod | false {
  if (offered === null) return "none";

  const offersPassword = offered.includes("password");
  if (offersPassword && !tried.includes("password")) return "password";

  const mayAnswerQuestions = !offersPassword || partialSuccess === true;
  if (
    mayAnswerQuestions &&
    offered.includes("keyboard-interactive") &&
    !tried.includes("keyboard-interactive")
  ) {
    return "keyboard-interactive";
  }
  return false;
}
