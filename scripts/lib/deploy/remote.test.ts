/**
 * @jest-environment node
 */

import { AddressInfo, createServer } from "node:net";

import { Server, utils } from "ssh2";

import { DeployConfig } from "./config";
import { DeployError } from "./DeployError";
import { hostKeyFingerprint } from "./hostKey";
import {
  connect,
  disconnect,
  RemoteSession,
  removalCommand,
  removalInput,
  runRemote,
} from "./remote";

// A small SSH server on this machine, with a host key made for the test.
// It accepts the user "me" with the password "secret", and answers every
// command with the command, then whatever was sent on its input.
const hostKeyPair = utils.generateKeyPairSync("ed25519");
const realFingerprint = hostKeyFingerprint(
  utils.parseKey(hostKeyPair.public) instanceof Error
    ? Buffer.alloc(0)
    : (
        utils.parseKey(hostKeyPair.public) as { getPublicSSH(): Buffer }
      ).getPublicSSH(),
);

let server: Server;
let port: number;
// Every password the server was offered, to check one is never sent early.
const passwordsSeen: string[] = [];
// Every login method tried, to check a wrong password is not sent twice.
const methodsSeen: string[] = [];

beforeAll(async () => {
  server = new Server({ hostKeys: [hostKeyPair.private] }, (client) => {
    client.on("authentication", (context) => {
      methodsSeen.push(context.method);
      if (context.method === "password") passwordsSeen.push(context.password);
      if (
        context.method === "password" &&
        context.username === "me" &&
        context.password === "secret"
      ) {
        context.accept();
      } else {
        // Offers keyboard-interactive too, which a wrong password must not
        // be followed by.
        context.reject(["password", "keyboard-interactive"]);
      }
    });
    client.on("ready", () => {
      client.on("session", (accept) => {
        const session = accept();
        session.on("sftp", (acceptSftp) => {
          acceptSftp();
        });
        session.on("exec", (acceptExec, _reject, info) => {
          const stream = acceptExec();
          // A command that never finishes, to test the timeout.
          if (info.command === "hang") return;
          let input = "";
          stream.on("data", (chunk: Buffer) => (input += chunk.toString()));
          stream.on("end", () => {
            stream.write(`ran: ${info.command}\n${input}`);
            stream.stderr.write("a warning\n");
            stream.exit(3);
            stream.end();
          });
        });
      });
    });
    client.on("error", () => undefined);
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );
  port = (server.address() as AddressInfo).port;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

function config(overrides: Partial<DeployConfig> = {}): DeployConfig {
  return {
    user: "me",
    host: "127.0.0.1",
    port,
    hostKey: realFingerprint,
    remotePath: "/srv/27wi",
    keep: [],
    ...overrides,
  };
}

describe("removal", () => {
  it("uses plain commands that csh and sh both run the same way", () => {
    for (const command of ["rm", "rmdir"] as const) {
      const text = removalCommand(command);
      expect(text).toBe(`xargs -0 -r ${command} --`);
      // Loops, variables, and quoting differ between csh and sh.
      expect(text).not.toMatch(/[;$"'`()]|while|\bdo\b/);
    }
  });

  it("sends each full path ending in NUL, so no file name is split or misread", () => {
    expect(
      removalInput(config(), ["a.html", "dir with space/b.js", "odd\nname"]),
    ).toBe(
      "/srv/27wi/a.html\0/srv/27wi/dir with space/b.js\0/srv/27wi/odd\nname\0",
    );
  });
});

describe("connect", () => {
  let session: RemoteSession | undefined;

  afterEach(async () => {
    if (session) await disconnect(session);
    session = undefined;
  });

  it("logs in once with the password and runs a command with input", async () => {
    const ask = jest.fn().mockResolvedValue("secret");
    session = await connect(config(), ask);

    expect(ask).toHaveBeenCalledTimes(1);
    expect(ask).toHaveBeenCalledWith("Password for me@127.0.0.1", true);

    const result = await runRemote(session, "find /srv/27wi", "a\nb\n");
    expect(result).toEqual({
      code: 3,
      stdout: "ran: find /srv/27wi\na\nb\n",
      stderr: "a warning\n",
    });
  });

  it("gives up on a command the server never finishes", async () => {
    session = await connect(config(), async () => "secret");
    await expect(runRemote(session, "hang", undefined, 100)).rejects.toThrow(
      /did not finish a command/,
    );
  });

  it("reports a connection that has dropped, not a raw error", async () => {
    session = await connect(config(), async () => "secret");
    await disconnect(session);
    const attempt = runRemote(session, "find /srv/27wi");
    await expect(attempt).rejects.toThrow(DeployError);
    await expect(attempt).rejects.toThrow(/Lost the connection/);
  });

  it("refuses a server whose host key does not match, shows its key, and never asks for the password", async () => {
    const ask = jest.fn().mockResolvedValue("secret");
    passwordsSeen.splice(0);
    const attempt = connect(
      config({ hostKey: `SHA256:${"A".repeat(43)}` }),
      ask,
    );
    await expect(attempt).rejects.toThrow(DeployError);
    await expect(attempt).rejects.toThrow(realFingerprint);
    expect(ask).not.toHaveBeenCalled();
    expect(passwordsSeen).toEqual([]);
  });

  it("does not ask for the password when the server cannot be reached", async () => {
    // A port that nothing is listening on: bind one, then release it.
    const unused = await new Promise<number>((resolve) => {
      const probe = createServer().listen(0, "127.0.0.1", () => {
        const { port: freePort } = probe.address() as AddressInfo;
        probe.close(() => resolve(freePort));
      });
    });
    const ask = jest.fn().mockResolvedValue("secret");
    await expect(connect(config({ port: unused }), ask)).rejects.toThrow(
      /Could not connect to 127\.0\.0\.1/,
    );
    expect(ask).not.toHaveBeenCalled();
  });

  it("without a host key, shows the server's key and stops before asking for a password", async () => {
    const ask = jest.fn().mockResolvedValue("secret");
    const attempt = connect(config({ hostKey: undefined }), ask);
    await expect(attempt).rejects.toThrow(DeployError);
    await expect(connect(config({ hostKey: undefined }), ask)).rejects.toThrow(
      `"hostKey": "${realFingerprint}"`,
    );
    expect(ask).not.toHaveBeenCalled();
  });

  it("reports a wrong password as a failed login, sent only once", async () => {
    methodsSeen.splice(0);
    passwordsSeen.splice(0);
    await expect(connect(config(), async () => "wrong")).rejects.toThrow(
      /Login to me@127\.0\.0\.1 failed/,
    );
    // The password went by one method, not also by keyboard-interactive.
    expect(passwordsSeen).toEqual(["wrong"]);
    expect(methodsSeen.filter((method) => method !== "none")).toEqual([
      "password",
    ]);
  });
});
