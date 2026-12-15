import { compareFiles, formatChangeReport, parseHashes } from "./changes";

const A = "a".repeat(64);
const B = "b".repeat(64);
const C = "c".repeat(64);

describe("parseHashes", () => {
  it("reads sha256sum lines and makes paths relative to remotePath", () => {
    const output = [
      `${A}  /srv/27wi/index.html`,
      `${B}  /srv/27wi/_next/static/a.js`,
      "",
    ].join("\n");
    expect(parseHashes(output, "/srv/27wi")).toEqual(
      new Map([
        ["index.html", A],
        ["_next/static/a.js", B],
      ]),
    );
  });

  it("keeps paths with spaces", () => {
    const hashes = parseHashes(`${A}  /srv/27wi/a file.html\n`, "/srv/27wi");
    expect(hashes.get("a file.html")).toBe(A);
  });

  it("accepts the binary-mode marker", () => {
    const hashes = parseHashes(`${A} */srv/27wi/x.png\n`, "/srv/27wi");
    expect(hashes.get("x.png")).toBe(A);
  });

  it("ignores lines that are not hashes or are outside remotePath", () => {
    const output = [
      "sha256sum: /srv/27wi/gone: No such file",
      `${A}  /srv/27wiother/x.html`,
      `${B}  /elsewhere/y.html`,
    ].join("\n");
    expect(parseHashes(output, "/srv/27wi").size).toBe(0);
  });
});

describe("compareFiles", () => {
  const local = new Map([
    ["new.html", A],
    ["same.html", B],
    ["changed.html", C],
    ["a/z.html", A],
  ]);
  const remote = new Map([
    ["same.html", B],
    ["changed.html", A],
    ["a/z.html", A],
    ["only-on-server.html", A],
  ]);

  it("sorts local files into added, changed, and unchanged", () => {
    expect(compareFiles(local, remote)).toEqual({
      added: ["new.html"],
      changed: ["changed.html"],
      unchanged: 2,
    });
  });

  it("does not report files that are only on the server", () => {
    const { added, changed } = compareFiles(local, remote);
    expect([...added, ...changed]).not.toContain("only-on-server.html");
  });

  it("treats everything as added when the server is empty", () => {
    expect(compareFiles(local, new Map())).toEqual({
      added: ["a/z.html", "changed.html", "new.html", "same.html"],
      changed: [],
      unchanged: 0,
    });
  });
});

describe("formatChangeReport", () => {
  it("summarizes, then lists new and overwritten files", () => {
    expect(
      formatChangeReport({
        added: ["new.html"],
        changed: ["old.html"],
        unchanged: 5,
      }),
    ).toEqual([
      "Upload would add 1 files, overwrite 1 with new contents, and rewrite 5 that are identical.",
      "",
      "New files (1):",
      "  new.html",
      "",
      "Overwritten with new contents (1):",
      "  old.html",
    ]);
  });

  it("leaves out a list that is empty", () => {
    const lines = formatChangeReport({
      added: [],
      changed: ["old.html"],
      unchanged: 0,
    });
    expect(lines.join("\n")).not.toContain("New files");
  });

  it("caps each list and says how many more", () => {
    const lines = formatChangeReport(
      { added: ["a", "b", "c"], changed: [], unchanged: 0 },
      2,
    );
    expect(lines.slice(-3)).toEqual(["  a", "  b", "  ... and 1 more"]);
  });
});
