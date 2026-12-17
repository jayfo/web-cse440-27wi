import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { hashDist, listDist, uploadFilter } from "./dist";

describe("dist", () => {
  let dist: string;

  beforeEach(() => {
    dist = mkdtempSync(path.join(os.tmpdir(), "deploy-dist-test-"));
    mkdirSync(path.join(dist, "_next", "static"), { recursive: true });
    writeFileSync(path.join(dist, "index.html"), "home");
    writeFileSync(path.join(dist, ".htaccess"), "rules");
    writeFileSync(path.join(dist, "_next", "static", "a.js"), "js");
  });

  afterEach(() => {
    rmSync(dist, { recursive: true, force: true });
  });

  it("lists files and directories with / separators, dotfiles included", () => {
    const { files, directories } = listDist(dist);
    expect(Array.from(files).sort()).toEqual([
      ".htaccess",
      "_next/static/a.js",
      "index.html",
    ]);
    expect(Array.from(directories).sort()).toEqual(["_next", "_next/static"]);
  });

  it("filters an upload to the chosen files, and always keeps directories", () => {
    const keep = uploadFilter(dist, new Set(["_next/static/a.js"]));
    expect(keep(path.join(dist, "_next", "static", "a.js"), false)).toBe(true);
    expect(keep(path.join(dist, "index.html"), false)).toBe(false);
    expect(keep(path.join(dist, "_next", "static"), true)).toBe(true);
  });

  it("hashes each file with SHA-256", () => {
    const hashes = hashDist(dist);
    expect(hashes.size).toBe(3);
    expect(hashes.get("index.html")).toBe(
      createHash("sha256").update("home").digest("hex"),
    );
  });
});
