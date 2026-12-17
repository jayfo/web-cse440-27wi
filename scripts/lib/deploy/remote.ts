import { AuthenticationType, Client, ClientChannel } from "ssh2";
import SftpClient from "ssh2-sftp-client";

import { nextLoginMethod } from "./auth";
import { FileHashes, parseHashes } from "./changes";
import { DeployConfig } from "./config";
import { DeployError } from "./DeployError";
import { uploadFilter } from "./dist";
import { hostKeyFingerprint } from "./hostKey";

// One connection to the server, used for running commands and for uploading.
export type RemoteSession = { sftp: SftpClient; client: Client };

// Asks the user a question. A secret is not shown as it is typed.
export type Ask = (question: string, secret: boolean) => Promise<string>;

export type ExecResult = {
  code: number | null;
  stdout: string;
  stderr: string;
};

export function userAtHost(config: DeployConfig): string {
  return `${config.user}@${config.host}`;
}

// The fingerprint the server presents. The connection is refused as soon as
// the key is seen, which is before any login, so no password is sent.
function presentedHostKey(config: DeployConfig): Promise<string> {
  return new Promise((resolve, reject) => {
    const client = new Client();
    let fingerprint: string | undefined;
    let settled = false;
    const finish = (error?: Error): void => {
      if (settled) return;
      settled = true;
      client.end();
      if (fingerprint !== undefined) {
        resolve(fingerprint);
      } else {
        reject(
          new DeployError(
            `Could not connect to ${config.host}: ${error ? error.message : "connection closed"}`,
          ),
        );
      }
    };
    client.on("error", finish);
    client.on("close", () => finish());
    client.connect({
      host: config.host,
      port: config.port,
      username: config.user,
      readyTimeout: 30000,
      hostVerifier: (key: Buffer) => {
        fingerprint = hostKeyFingerprint(key);
        return false;
      },
    });
  });
}

function hostKeyMismatch(
  config: DeployConfig,
  fingerprint: string,
): DeployError {
  return new DeployError(
    `The host key of ${config.host} is ${fingerprint}, which does not match hostKey in the config.`,
  );
}

// Connect once, asking for the password once. The server's key must match
// config.hostKey, so a different server (or one in the middle) is refused.
// The key is checked first, by a connection that sends no login, so the
// password is only asked for once the server is known to be the right one.
// Without a hostKey, show the server's fingerprint and stop.
export async function connect(
  config: DeployConfig,
  ask: Ask,
): Promise<RemoteSession> {
  const presented = await presentedHostKey(config);
  if (config.hostKey === undefined) {
    throw new DeployError(
      `hostKey is not set in the config. ${config.host} presented ${presented}. Confirm that with the server's administrators, then add "hostKey": "${presented}" to the config.`,
    );
  }
  if (presented !== config.hostKey) throw hostKeyMismatch(config, presented);

  const password = await ask(`Password for ${userAtHost(config)}`, true);

  // By default the library prints a line when a connection ends. A drop in
  // the middle of an operation already makes that operation fail with an error.
  const nothing = (): void => undefined;
  const sftp = new SftpClient("deploy", {
    error: nothing,
    end: nothing,
    close: nothing,
  });
  // ssh2-sftp-client keeps its ssh2 client here but does not declare it.
  const client = (sftp as unknown as { client: Client }).client;
  let rejectedFingerprint: string | undefined;
  const tried: string[] = [];

  // Some servers ask for the password this way, and may ask for more,
  // such as a one-time code, which the user is asked for.
  client.on(
    "keyboard-interactive",
    (_name, _instructions, _lang, questions, finish) => {
      (async () => {
        const answers: string[] = [];
        for (const question of questions) {
          answers.push(
            /password/i.test(question.prompt)
              ? password
              : await ask(question.prompt.trim(), !question.echo),
          );
        }
        finish(answers);
      })().catch(() => finish([]));
    },
  );

  try {
    await sftp.connect({
      host: config.host,
      port: config.port,
      username: config.user,
      password,
      tryKeyboard: true,
      // Without this the library sends the password by every method it
      // knows, which is a second failed login for each wrong password.
      authHandler: (
        offered: AuthenticationType[] | null,
        partialSuccess: boolean | null,
      ) => {
        const method = nextLoginMethod(offered, partialSuccess, tried);
        if (method) tried.push(method);
        return method;
      },
      readyTimeout: 30000,
      // The build runs while this connection is open.
      keepaliveInterval: 15000,
      // Checked again here, because this is a second connection and the
      // login must never go to a server whose key has changed in between.
      hostVerifier: (key: Buffer) => {
        const fingerprint = hostKeyFingerprint(key);
        if (fingerprint === config.hostKey) return true;
        rejectedFingerprint = fingerprint;
        return false;
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (rejectedFingerprint) throw hostKeyMismatch(config, rejectedFingerprint);
    if (/authentication methods failed/i.test(message)) {
      throw new DeployError(
        `Login to ${userAtHost(config)} failed. Check the user name and password.`,
      );
    }
    throw new DeployError(`Could not connect to ${config.host}: ${message}`);
  }
  return { sftp, client };
}

export async function disconnect(session: RemoteSession): Promise<void> {
  try {
    await session.sftp.end();
  } catch {
    // Already closed.
  }
}

// Copy everything in localDir, including dotfiles such as .htaccess, into
// the server's remotePath, overwriting files that are already there.
export async function upload(
  session: RemoteSession,
  localDir: string,
  config: DeployConfig,
  files: Set<string>,
): Promise<void> {
  try {
    await session.sftp.uploadDir(localDir, config.remotePath, {
      filter: uploadFilter(localDir, files),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new DeployError(`Upload failed: ${message}`);
  }
}

// Long enough to hash a large site over a slow link, short enough that a
// server that stops answering does not leave the deploy waiting forever.
const COMMAND_TIMEOUT_MS = 5 * 60 * 1000;

// Run a fixed command on the server. Paths go over stdin, never into the command.
// Problems, including a connection that has dropped, are DeployErrors.
export function runRemote(
  session: RemoteSession,
  command: string,
  input?: string,
  timeoutMs: number = COMMAND_TIMEOUT_MS,
): Promise<ExecResult> {
  return new Promise((resolve, reject) => {
    let channel: ClientChannel | undefined;
    let settled = false;
    const finish = (settle: () => void): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      settle();
    };
    const timer = setTimeout(() => {
      finish(() => {
        channel?.close();
        reject(
          new DeployError(
            `The server did not finish a command within ${Math.round(timeoutMs / 1000)} seconds.`,
          ),
        );
      });
    }, timeoutMs);

    try {
      session.client.exec(command, (error, stream) => {
        if (error) {
          finish(() =>
            reject(
              new DeployError(
                `Could not run a command on the server: ${error.message}`,
              ),
            ),
          );
          return;
        }
        channel = stream;
        const out: Buffer[] = [];
        const err: Buffer[] = [];
        stream.on("data", (chunk: Buffer) => out.push(chunk));
        stream.stderr.on("data", (chunk: Buffer) => err.push(chunk));
        stream.on("close", (code: number | null) =>
          finish(() =>
            resolve({
              code,
              stdout: Buffer.concat(out).toString("utf8"),
              stderr: Buffer.concat(err).toString("utf8"),
            }),
          ),
        );
        stream.end(input);
      });
    } catch (error) {
      // ssh2 throws, not calls back, when the connection is already closed.
      const message = error instanceof Error ? error.message : String(error);
      finish(() =>
        reject(
          new DeployError(`Lost the connection to the server: ${message}`),
        ),
      );
    }
  });
}

function detail(result: ExecResult): string {
  const text = result.stderr.trim();
  return text === "" ? "" : ` ${text}`;
}

// Lines of "<type>\t<path relative to remotePath>" for everything beneath it.
export async function listRemote(
  session: RemoteSession,
  config: DeployConfig,
): Promise<string> {
  const result = await runRemote(
    session,
    `find ${config.remotePath} -mindepth 1 -printf '%y\\t%P\\n'`,
  );
  if (result.code !== 0) {
    throw new DeployError(
      `Could not list the server's files (needs GNU find on the server).${detail(result)}`,
    );
  }
  return result.stdout;
}

// The SHA-256 of every file under remotePath, by path relative to it.
// Read-only: it only lists and reads files.
export async function hashRemote(
  session: RemoteSession,
  config: DeployConfig,
): Promise<FileHashes> {
  const result = await runRemote(
    session,
    `find ${config.remotePath} -type f -print0 | xargs -0 -r sha256sum`,
  );
  if (result.code !== 0 && result.stdout === "") {
    throw new DeployError(
      `Could not read the server's files (needs GNU find, xargs, and sha256sum on the server).${detail(result)}`,
    );
  }
  if (result.code !== 0) {
    // Some files could not be read, so they will show up as new.
    console.warn(
      `Some files on the server could not be read:${detail(result)}`,
    );
  }
  return parseHashes(result.stdout, config.remotePath);
}

// The command that removes the paths sent on its input. It is a plain
// command with no shell syntax, because the server may run commands through
// csh or tcsh, which cannot read sh loops.
export function removalCommand(command: "rm" | "rmdir"): string {
  return `xargs -0 -r ${command} --`;
}

// The paths to remove, as full paths separated by NUL (what xargs -0 reads),
// so no file name can be mistaken for something else.
export function removalInput(
  config: DeployConfig,
  relativePaths: string[],
): string {
  return relativePaths
    .map((relativePath) => `${config.remotePath}/${relativePath}\0`)
    .join("");
}

async function removeEach(
  session: RemoteSession,
  config: DeployConfig,
  command: "rm" | "rmdir",
  relativePaths: string[],
): Promise<boolean> {
  if (relativePaths.length === 0) return true;
  const result = await runRemote(
    session,
    removalCommand(command),
    removalInput(config, relativePaths),
  );
  if (result.stderr.trim() !== "") console.error(result.stderr.trim());
  return result.code === 0;
}

export function removeRemoteFiles(
  session: RemoteSession,
  config: DeployConfig,
  relativePaths: string[],
): Promise<boolean> {
  return removeEach(session, config, "rm", relativePaths);
}

// rmdir only removes empty directories, so nothing in use is lost.
export function removeRemoteDirectories(
  session: RemoteSession,
  config: DeployConfig,
  relativePaths: string[],
): Promise<boolean> {
  return removeEach(session, config, "rmdir", relativePaths);
}
