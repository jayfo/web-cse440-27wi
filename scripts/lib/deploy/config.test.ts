import { parseConfig } from "./config";
import { DeployError } from "./DeployError";

const valid = {
  user: "me",
  host: "server.example.edu",
  hostKey: "SHA256:fFGrXsuygSDc7hcz4WectsiETkD6vafWX43OaQalUt4",
  port: 22,
  remotePath: "/home/me/courses/cse440/27wi/",
  keep: ["csenetid/", "uwnetid/"],
};

function parse(overrides: object): ReturnType<typeof parseConfig> {
  return parseConfig(JSON.stringify({ ...valid, ...overrides }), "test config");
}

describe("parseConfig", () => {
  it("accepts a valid config and trims the trailing slash", () => {
    expect(parse({})).toEqual({
      ...valid,
      remotePath: "/home/me/courses/cse440/27wi",
    });
  });

  it("defaults keep to an empty list and port to 22", () => {
    expect(parse({ keep: undefined }).keep).toEqual([]);
    expect(parse({ port: undefined }).port).toBe(22);
  });

  it("allows the host key to be left out until it is confirmed", () => {
    expect(parse({ hostKey: undefined }).hostKey).toBeUndefined();
  });

  it("requires a host key that is given to look like an SSH fingerprint", () => {
    expect(() => parse({ hostKey: "" })).toThrow(DeployError);
    expect(() => parse({ hostKey: "SHA256:short" })).toThrow(DeployError);
    expect(() => parse({ hostKey: "not a fingerprint" })).toThrow(DeployError);
  });

  it("rejects a port that is not a whole number from 1 to 65535", () => {
    expect(() => parse({ port: 0 })).toThrow(DeployError);
    expect(() => parse({ port: 70000 })).toThrow(DeployError);
    expect(() => parse({ port: 22.5 })).toThrow(DeployError);
    expect(() => parse({ port: "22" })).toThrow(DeployError);
  });

  it("rejects text that is not JSON", () => {
    expect(() => parseConfig("{", "test config")).toThrow(DeployError);
  });

  it("requires user, host, and remotePath", () => {
    expect(() => parse({ user: "" })).toThrow(DeployError);
    expect(() => parse({ host: undefined })).toThrow(DeployError);
    expect(() => parse({ remotePath: undefined })).toThrow(DeployError);
  });

  it("rejects a remotePath that is relative or has unsafe characters", () => {
    expect(() => parse({ remotePath: "relative/27wi" })).toThrow(DeployError);
    expect(() => parse({ remotePath: "/a b/27wi" })).toThrow(DeployError);
    expect(() => parse({ remotePath: "/a;rm -rf/27wi" })).toThrow(DeployError);
    expect(() => parse({ remotePath: "/a/$(x)/27wi" })).toThrow(DeployError);
    expect(() => parse({ remotePath: "/a/../27wi" })).toThrow(DeployError);
  });

  it("rejects keep entries that are absolute, empty, or climb out", () => {
    expect(() => parse({ keep: ["/etc"] })).toThrow(DeployError);
    expect(() => parse({ keep: [""] })).toThrow(DeployError);
    expect(() => parse({ keep: ["../x"] })).toThrow(DeployError);
    expect(() => parse({ keep: ["a/../b"] })).toThrow(DeployError);
    expect(() => parse({ keep: "csenetid" })).toThrow(DeployError);
  });
});
