import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "biblibook_session";

type SessionPayload = {
  expiresAt: number;
};

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function equal(left: string, right: string): boolean {
  const leftDigest = createHash("sha256").update(left).digest();
  const rightDigest = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftDigest, rightDigest);
}

function readCookie(request: Request, name: string): string | null {
  const cookies = request.headers.get("cookie") ?? "";

  for (const cookie of cookies.split(";")) {
    const [cookieName, ...valueParts] = cookie.trim().split("=");
    if (cookieName === name) return valueParts.join("=");
  }

  return null;
}

export function accessKeyMatches(candidate: string, expected: string): boolean {
  return equal(candidate, expected);
}

export function createSessionToken(secret: string): string {
  const payload = encode(JSON.stringify({ expiresAt: Date.now() + 8 * 60 * 60 * 1000 } satisfies SessionPayload));
  return `${payload}.${sign(payload, secret)}`;
}

export function createSessionCookie(token: string, secure: boolean): string {
  const attributes = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=28800",
  ];

  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}

export function clearSessionCookie(secure: boolean): string {
  const attributes = [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];

  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}

export function hasValidSession(request: Request, secret: string): boolean {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return false;

  const separator = token.lastIndexOf(".");
  if (separator < 1) return false;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!equal(signature, sign(payload, secret))) return false;

  try {
    const session = JSON.parse(decode(payload)) as SessionPayload;
    return Number.isFinite(session.expiresAt) && session.expiresAt > Date.now();
  } catch {
    return false;
  }
}

