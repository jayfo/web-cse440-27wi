// Shown after the options in --help. The options themselves are listed by
// commander, from their definitions in options.ts.
export const CONFIG_HELP = `
Before building, it checks that the config is valid, that the base path in
.env.production matches the quarter, and that there are no uncommitted
changes. It then asks for your password once and connects, so a wrong
password or host key stops it before the build. It runs the type-check and
tests and exports the site.

Before uploading, it compares dist with the server, using only read-only
commands there, and shows which files are new and which will be overwritten
with different contents (and, with --prune, which will be deleted after the
upload). The server needs GNU find, xargs, and sha256sum. Then it asks one
question, which covers the upload and any deletions listed, and does not ask
again. A dry run stops after the comparison.

Server details are read from scripts/deploy.config.json, which is not
committed. Copy scripts/deploy.config.example.json and fill it in:
  user        your login on the server
  host        the server's name
  port        optional, 22 if left out
  hostKey     the server's host key fingerprint, like "SHA256:...". The
              connection is refused if the server's key is different. Leave
              it out the first time: the script connects, shows the
              fingerprint the server presents, and stops before any login.
              Confirm that with the server's administrators, then add it.
  remotePath  absolute path of this quarter's folder, ending in the quarter
              such as /27wi (required for --prune)
  keep        optional list of paths that --prune never lists or deletes,
              relative to remotePath and matched from its root only, such as
              "csenetid/". A folder keeps everything beneath it.
`;
