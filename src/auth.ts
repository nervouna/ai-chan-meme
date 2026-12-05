const encoder = new TextEncoder();

export const MIN_SECRET_LENGTH = 32;

// A Deploy to Cloudflare user could enter a short or placeholder secret; serve nothing until both are strong.
export function secretsReady(env: { MEME_TOKEN?: string; IMAGE_KEY?: string }): boolean {
  return (
    (env.MEME_TOKEN ?? "").length >= MIN_SECRET_LENGTH &&
    (env.IMAGE_KEY ?? "").length >= MIN_SECRET_LENGTH
  );
}

export async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < viewA.length; i++) {
    diff |= (viewA[i] ?? 0) ^ (viewB[i] ?? 0);
  }
  return diff === 0;
}

export async function verifyToken(
  candidate: string,
  expected: string | undefined,
): Promise<boolean> {
  if (!candidate || !expected) {
    return false;
  }
  return timingSafeEqual(candidate, expected);
}

export function bearerToken(request: Request): string | undefined {
  const header = request.headers.get("Authorization");
  const match = header ? /^Bearer\s+(\S+)$/i.exec(header.trim()) : null;
  return match?.[1];
}

export async function imageSignature(key: string, file: string): Promise<string> {
  const hmacKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(file)));
  return Array.from(mac.slice(0, 12), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
