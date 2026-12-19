/**
 * Optional local parental PIN. This is a CASUAL ACCESS BARRIER for young
 * children, not account security: anyone with device access can clear
 * browser storage. The PIN is stored only as a salted SHA-256 hash.
 */
const SALT = "ghiras-local-pin-v1";

export function isValidPin(pin: string) {
  return /^\d{4,6}$/.test(pin);
}

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`${SALT}:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyPin(pin: string, hash: string | null): Promise<boolean> {
  if (!hash) return true;
  return (await hashPin(pin)) === hash;
}
