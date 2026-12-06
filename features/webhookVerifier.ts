export interface PublicKeyRecord {
  keyId: string;
  algorithm: "Ed25519";
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
  publicKeyBase64OrSpki: string;
  expiresAt?: string;
}

export interface VerifyWebhookInput {
  rawBodyText: string;
  headers: Record<string, string | undefined>;
  keysRegistry: PublicKeyRecord[];
  maxSkewSeconds?: number;
}

export interface VerifyWebhookResult {
  valid: boolean;
  code:
    | "VERIFIED"
    | "MISSING_HEADERS"
    | "INVALID_TIMESTAMP"
    | "STALE_OR_FUTURE_TIMESTAMP"
    | "UNSUPPORTED_ALGORITHM"
    | "KEY_NOT_FOUND"
    | "KEY_REVOKED"
    | "KEY_NOT_ACTIVE"
    | "PAYLOAD_HASH_MISMATCH"
    | "INVALID_SIGNATURE"
    | "MALFORMED_JSON";
  reason: string;
  keyId?: string;
  eventId?: string;
}

function normalizeHeaderLookup(headers: Record<string, string | undefined>): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers || {})) {
    if (typeof v === "string") {
      map[k.toLowerCase()] = v.trim();
    }
  }
  return map;
}

function canonicalizeRFC8785(value: any): string {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("RFC8785_NON_FINITE_NUMBER");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return (
      "[" +
      value
        .map((item) =>
          item === undefined || typeof item === "function" || typeof item === "symbol"
            ? "null"
            : canonicalizeRFC8785(item)
        )
        .join(",") +
      "]"
    );
  }
  if (typeof value === "object") {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined && typeof value[k] !== "function" && typeof value[k] !== "symbol")
      .sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalizeRFC8785(value[k])).join(",") + "}";
  }
  throw new Error("RFC8785_UNSUPPORTED_TYPE");
}

function base64OrBase64UrlToBytes(input: string): Uint8Array {
  const cleaned = input
    .replace(/-----BEGIN PUBLIC KEY-----/g, "")
    .replace(/-----END PUBLIC KEY-----/g, "")
    .replace(/\s+/g, "");
  const normalized = cleaned.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function sha256Hex(text: string): Promise<string> {
  const encoded = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", toArrayBuffer(encoded));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  if (la.length !== lb.length) return false;
  let diff = 0;
  for (let i = 0; i < la.length; i++) {
    diff |= la.charCodeAt(i) ^ lb.charCodeAt(i);
  }
  return diff === 0;
}

async function importEd25519PublicKey(keyMaterial: string): Promise<CryptoKey> {
  const bytes = base64OrBase64UrlToBytes(keyMaterial);

  if (bytes.length === 32) {
    const spkiPrefix = new Uint8Array([
      0x30, 0x2a, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x03, 0x21, 0x00,
    ]);
    const wrapped = new Uint8Array(spkiPrefix.length + bytes.length);
    wrapped.set(spkiPrefix, 0);
    wrapped.set(bytes, spkiPrefix.length);
    return crypto.subtle.importKey("spki", toArrayBuffer(wrapped), { name: "Ed25519" }, false, ["verify"]);
  }

  return crypto.subtle.importKey("spki", toArrayBuffer(bytes), { name: "Ed25519" }, false, ["verify"]);
}

export async function verifyWebhookSignature(input: VerifyWebhookInput): Promise<VerifyWebhookResult> {
  const h = normalizeHeaderLookup(input.headers);
  const keyId = h["x-diva-key-id"];
  const signatureB64Url = h["x-diva-signature"];
  const payloadHashHeader = h["x-diva-payload-hash"];
  const timestampStr = h["x-diva-timestamp"];
  const algorithm = h["x-diva-algorithm"] || "Ed25519";
  const eventId = h["x-diva-event-id"];

  if (!keyId || !signatureB64Url || !payloadHashHeader || !timestampStr) {
    return {
      valid: false,
      code: "MISSING_HEADERS",
      reason: "Missing required X-Diva-* signature headers.",
      keyId,
      eventId,
    };
  }

  if (algorithm !== "Ed25519") {
    return {
      valid: false,
      code: "UNSUPPORTED_ALGORITHM",
      reason: `Unsupported signature algorithm: ${algorithm}`,
      keyId,
      eventId,
    };
  }

  const parsedTime = Date.parse(timestampStr);
  if (Number.isNaN(parsedTime)) {
    return {
      valid: false,
      code: "INVALID_TIMESTAMP",
      reason: "Invalid X-Diva-Timestamp format.",
      keyId,
      eventId,
    };
  }

  const maxSkewMs = (input.maxSkewSeconds ?? 300) * 1000;
  const ageMs = Math.abs(Date.now() - parsedTime);
  if (ageMs > maxSkewMs) {
    return {
      valid: false,
      code: "STALE_OR_FUTURE_TIMESTAMP",
      reason: "Webhook timestamp outside allowed freshness window.",
      keyId,
      eventId,
    };
  }

  const keyRecord = (input.keysRegistry || []).find((k) => k.keyId === keyId);
  if (!keyRecord) {
    return {
      valid: false,
      code: "KEY_NOT_FOUND",
      reason: `Public key '${keyId}' not found in registry.`,
      keyId,
      eventId,
    };
  }

  if (keyRecord.status === "REVOKED") {
    return {
      valid: false,
      code: "KEY_REVOKED",
      reason: `Signing key '${keyId}' is REVOKED and rejected.`,
      keyId,
      eventId,
    };
  }

  if (keyRecord.status !== "ACTIVE") {
    return {
      valid: false,
      code: "KEY_NOT_ACTIVE",
      reason: `Signing key '${keyId}' status is '${keyRecord.status}'.`,
      keyId,
      eventId,
    };
  }

  if (keyRecord.expiresAt && Date.now() > Date.parse(keyRecord.expiresAt)) {
    return {
      valid: false,
      code: "KEY_NOT_ACTIVE",
      reason: `Signing key '${keyId}' has expired.`,
      keyId,
      eventId,
    };
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(input.rawBodyText);
  } catch {
    return {
      valid: false,
      code: "MALFORMED_JSON",
      reason: "Webhook body is not valid JSON.",
      keyId,
      eventId,
    };
  }

  const canonicalBody = canonicalizeRFC8785(parsedBody);
  const computedHashHex = await sha256Hex(canonicalBody);

  if (!constantTimeEqual(computedHashHex, payloadHashHeader)) {
    return {
      valid: false,
      code: "PAYLOAD_HASH_MISMATCH",
      reason: "Canonical RFC8785 SHA-256 hash does not match X-Diva-Payload-Hash.",
      keyId,
      eventId,
    };
  }

  try {
    const pubKey = await importEd25519PublicKey(keyRecord.publicKeyBase64OrSpki);
    const sigBytes = toArrayBuffer(base64OrBase64UrlToBytes(signatureB64Url));
    const msgBytes = toArrayBuffer(new TextEncoder().encode(canonicalBody));

    const isValidSig = await crypto.subtle.verify("Ed25519", pubKey, sigBytes, msgBytes);
    if (!isValidSig) {
      return {
        valid: false,
        code: "INVALID_SIGNATURE",
        reason: "Ed25519 signature verification failed.",
        keyId,
        eventId,
      };
    }
  } catch {
    return {
      valid: false,
      code: "INVALID_SIGNATURE",
      reason: "Ed25519 signature or public key format is invalid.",
      keyId,
      eventId,
    };
  }

  return {
    valid: true,
    code: "VERIFIED",
    reason: "Webhook RFC8785 payload hash and Ed25519 signature verified.",
    keyId,
    eventId,
  };
}

