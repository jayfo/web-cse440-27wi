import {
  classifyServerPaths,
  deepestFirst,
  formatStaleReport,
  hasStale,
  isKept,
  uploadQuestion,
} from "./stalePaths";

describe("isKept", () => {
  it("keeps an exact path and everything beneath a directory", () => {
    expect(isKept("private", ["private/"])).toBe(true);
    expect(isKept("private/x/y", ["private"])).toBe(true);
    expect(isKept(".htpasswd", [".htpasswd"])).toBe(true);
  });

  it("matches only from the root, not at any depth", () => {
    expect(isKept("csenetid/site/index.html", ["csenetid/"])).toBe(true);
    expect(isKept("projects/csenetid", ["csenetid/"])).toBe(false);
    expect(isKept("projects/csenetid/x.html", ["csenetid/"])).toBe(false);
  });

  it("does not match a longer name that shares a prefix", () => {
    expect(isKept("privateer.txt", ["private"])).toBe(false);
  });

  it("keeps nothing for an empty list", () => {
    expect(isKept("a", [])).toBe(false);
  });
});

describe("classifyServerPaths", () => {
  const files = new Set(["index.html", "calendar.html", "_next/a.js"]);
  const directories = new Set(["_next"]);
  const listing = [
    "f\tindex.html",
    "f\tcalendar.html",
    "d\t_next",
    "f\t_next/a.js",
    "f\t_next/old.js",
    "f\tprojects/abroad.html",
    "d\tprojects",
    "f\t.htpasswd",
    "d\tprivate",
    "f\tprivate/notes.txt",
    "f\tfile with spaces.html",
    "",
  ].join("\n");

  it("finds files and directories that are not in dist or kept", () => {
    const result = classifyServerPaths(listing, files, directories, [
      ".htpasswd",
      "private/",
    ]);
    expect(result.staleFiles).toEqual([
      "_next/old.js",
      "projects/abroad.html",
      "file with spaces.html",
    ]);
    expect(result.staleDirectories).toEqual(["projects"]);
    expect(result.keptCount).toBe(3);
  });

  it("keeps a directory that holds a kept path, and deletes its other contents", () => {
    const result = classifyServerPaths(
      "d\told\nf\told/other.html\nf\told/keep.txt\nd\told/sub\nd\told/sub/deep\nf\told/sub/deep/me.txt\n",
      new Set(),
      new Set(),
      ["old/sub/deep/me.txt", "old/keep.txt"],
    );
    expect(result.staleFiles).toEqual(["old/other.html"]);
    // "old", "old/sub", and "old/sub/deep" all lead to something kept.
    expect(result.staleDirectories).toEqual([]);
  });

  it("finds nothing when the server matches dist", () => {
    const result = classifyServerPaths(
      "f\tindex.html\nd\t_next\nf\t_next/a.js\n",
      files,
      directories,
      [],
    );
    expect(result.staleFiles).toEqual([]);
    expect(result.staleDirectories).toEqual([]);
  });
});

describe("uploadQuestion", () => {
  const none = { staleFiles: [], staleDirectories: [], keptCount: 2 };

  it("asks only about the upload when there is nothing to delete", () => {
    expect(uploadQuestion("me@host")).toBe("Upload to me@host?");
    expect(uploadQuestion("me@host", none)).toBe("Upload to me@host?");
  });

  it("says how many files and directories will be deleted too", () => {
    expect(
      uploadQuestion("me@host", {
        staleFiles: ["a", "b"],
        staleDirectories: ["d"],
        keptCount: 0,
      }),
    ).toBe("Upload to me@host and delete 2 stale files and 1 stale directory?");
  });

  it("counts directories alone as something to delete", () => {
    expect(hasStale({ ...none, staleDirectories: ["d"] })).toBe(true);
    expect(hasStale(none)).toBe(false);
  });
});

describe("deepestFirst", () => {
  it("orders nested directories before their parents", () => {
    expect(deepestFirst(["a", "a/b/c", "a/b", "z"])).toEqual([
      "a/b/c",
      "a/b",
      "a",
      "z",
    ]);
  });

  it("does not change the list it is given", () => {
    const directories = ["a", "a/b"];
    deepestFirst(directories);
    expect(directories).toEqual(["a", "a/b"]);
  });
});

describe("formatStaleReport", () => {
  it("summarizes, then lists files and directories", () => {
    expect(
      formatStaleReport({
        staleFiles: ["a.html"],
        staleDirectories: ["old"],
        keptCount: 0,
      }),
    ).toEqual([
      "On the server but not in dist: 1 file, 1 directory",
      "  a.html",
      "  old/",
    ]);
  });
});
