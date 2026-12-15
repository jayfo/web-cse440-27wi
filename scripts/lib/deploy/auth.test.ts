import { nextLoginMethod } from "./auth";

describe("nextLoginMethod", () => {
  it("starts by asking the server which methods it offers", () => {
    expect(nextLoginMethod(null, null, [])).toBe("none");
  });

  it("sends the password once, and then stops when it is wrong", () => {
    // barb offers these, and no keyboard-interactive.
    const offered = [
      "publickey",
      "gssapi-keyex",
      "gssapi-with-mic",
      "password",
    ];
    expect(nextLoginMethod(offered, false, ["none"])).toBe("password");
    expect(nextLoginMethod(offered, false, ["none", "password"])).toBe(false);
  });

  it("does not follow a wrong password with keyboard-interactive", () => {
    const offered = ["password", "keyboard-interactive"];
    expect(nextLoginMethod(offered, false, ["none", "password"])).toBe(false);
  });

  it("uses keyboard-interactive when the server has no password method", () => {
    const offered = ["keyboard-interactive"];
    expect(nextLoginMethod(offered, false, ["none"])).toBe(
      "keyboard-interactive",
    );
    expect(
      nextLoginMethod(offered, false, ["none", "keyboard-interactive"]),
    ).toBe(false);
  });

  it("goes on to keyboard-interactive after a password accepted as a first step", () => {
    expect(
      nextLoginMethod(["keyboard-interactive"], true, ["none", "password"]),
    ).toBe("keyboard-interactive");
  });

  it("stops when nothing it can use is offered", () => {
    expect(
      nextLoginMethod(["publickey", "gssapi-with-mic"], false, ["none"]),
    ).toBe(false);
  });
});
