import { DeployError } from "./DeployError";
import { assertBasePathMatches, basePathFromEnv, quarterSlug } from "./quarter";

describe("quarterSlug", () => {
  it("builds the year and quarter code", () => {
    expect(quarterSlug("Winter 2027")).toBe("27wi");
    expect(quarterSlug("Spring 2026")).toBe("26sp");
    expect(quarterSlug("Summer 2026")).toBe("26su");
    expect(quarterSlug("Autumn 2025")).toBe("25au");
  });

  it("rejects names it does not recognize", () => {
    expect(() => quarterSlug("Fall 2026")).toThrow(DeployError);
    expect(() => quarterSlug("Winter 27")).toThrow(DeployError);
  });
});

describe("basePathFromEnv", () => {
  it("reads the quoted value", () => {
    expect(
      basePathFromEnv('OTHER=1\nNEXT_PUBLIC_BASEPATH="/courses/cse440/27wi"\n'),
    ).toBe("/courses/cse440/27wi");
  });

  it("is empty when missing", () => {
    expect(basePathFromEnv("OTHER=1\n")).toBe("");
  });
});

describe("assertBasePathMatches", () => {
  it("accepts a path that ends in the slug", () => {
    expect(() =>
      assertBasePathMatches("/courses/cse440/27wi", "27wi"),
    ).not.toThrow();
  });

  it("rejects another quarter, a missing path, and a partial match", () => {
    expect(() => assertBasePathMatches("/courses/cse440/25au", "27wi")).toThrow(
      DeployError,
    );
    expect(() => assertBasePathMatches("", "27wi")).toThrow(DeployError);
    expect(() =>
      assertBasePathMatches("/courses/cse440/x27wi", "27wi"),
    ).toThrow(DeployError);
  });
});
