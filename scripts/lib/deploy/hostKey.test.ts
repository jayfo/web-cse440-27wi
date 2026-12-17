import { HOST_KEY_PATTERN, hostKeyFingerprint } from "./hostKey";

describe("hostKeyFingerprint", () => {
  it("gives the SHA256 fingerprint in the form OpenSSH shows", () => {
    // sha256("abc") in base64 is ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=
    expect(hostKeyFingerprint(Buffer.from("abc"))).toBe(
      "SHA256:ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0",
    );
  });

  it("always matches the pattern used to validate the config", () => {
    expect(HOST_KEY_PATTERN.test(hostKeyFingerprint(Buffer.from("x")))).toBe(
      true,
    );
  });
});

describe("HOST_KEY_PATTERN", () => {
  it("accepts a fingerprint as ssh prints it", () => {
    expect(
      HOST_KEY_PATTERN.test(
        "SHA256:fFGrXsuygSDc7hcz4WectsiETkD6vafWX43OaQalUt4",
      ),
    ).toBe(true);
  });

  it("rejects other text", () => {
    expect(HOST_KEY_PATTERN.test("")).toBe(false);
    expect(HOST_KEY_PATTERN.test("SHA256:short")).toBe(false);
    expect(HOST_KEY_PATTERN.test("MD5:aa:bb:cc")).toBe(false);
    expect(
      HOST_KEY_PATTERN.test(
        "SHA256:fFGrXsuygSDc7hcz4WectsiETkD6vafWX43OaQalUt4=",
      ),
    ).toBe(false);
  });
});
