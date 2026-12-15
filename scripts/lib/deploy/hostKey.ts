import { createHash } from "node:crypto";

// The form OpenSSH prints for a host key: "SHA256:" and 43 base64 characters.
export const HOST_KEY_PATTERN = /^SHA256:[A-Za-z0-9+/]{43}$/;

// The fingerprint of a server's public key, as OpenSSH shows it, so it can
// be compared with what ssh printed or what the server's administrators publish.
export function hostKeyFingerprint(key: Buffer): string {
  const digest = createHash("sha256").update(key).digest("base64");
  return `SHA256:${digest.replace(/=+$/, "")}`;
}
