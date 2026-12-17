import { existsSync, readFileSync } from "node:fs";

import { DeployError } from "./DeployError";
import { HOST_KEY_PATTERN } from "./hostKey";

export type DeployConfig = {
  user: string;
  host: string;
  port: number;
  // Left out until the user has confirmed the server's fingerprint.
  hostKey?: string;
  remotePath: string;
  keep: string[];
};

// remotePath is placed in a command run on the server, so keep it plain.
const SAFE_REMOTE_PATH = /^[A-Za-z0-9_\-./]+$/;

// Check the contents of a config file. Source names the file in messages.
export function parseConfig(text: string, source: string): DeployConfig {
  let config: Partial<DeployConfig>;
  try {
    config = JSON.parse(text) as Partial<DeployConfig>;
  } catch {
    throw new DeployError(`${source} is not valid JSON.`);
  }

  const { user, host, hostKey, remotePath, port = 22, keep = [] } = config;
  if (!user || !host || !remotePath) {
    throw new DeployError(`${source} needs user, host, and remotePath.`);
  }
  if (hostKey !== undefined && !HOST_KEY_PATTERN.test(hostKey)) {
    throw new DeployError(
      "hostKey must be the server's fingerprint in the form \"SHA256:...\" that ssh shows, which the server's administrators can confirm.",
    );
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new DeployError("port must be a whole number from 1 to 65535.");
  }
  if (
    !remotePath.startsWith("/") ||
    !SAFE_REMOTE_PATH.test(remotePath) ||
    remotePath.split("/").includes("..")
  ) {
    throw new DeployError(
      'remotePath must be an absolute path of letters, digits, and _ - . / only, without "..".',
    );
  }
  if (
    !Array.isArray(keep) ||
    keep.some(
      (entry) =>
        typeof entry !== "string" ||
        entry === "" ||
        entry.startsWith("/") ||
        entry.split("/").includes(".."),
    )
  ) {
    throw new DeployError(
      '"keep" must be a list of paths relative to remotePath, without "..".',
    );
  }
  return {
    user,
    host,
    port,
    hostKey,
    remotePath: remotePath.replace(/\/+$/, ""),
    keep,
  };
}

export function loadConfig(configPath: string): DeployConfig {
  if (!existsSync(configPath)) {
    throw new DeployError(
      "scripts/deploy.config.json not found. Copy scripts/deploy.config.example.json and fill it in.",
    );
  }
  return parseConfig(
    readFileSync(configPath, "utf8"),
    "scripts/deploy.config.json",
  );
}
