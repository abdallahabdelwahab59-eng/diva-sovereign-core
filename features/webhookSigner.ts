export const WEBHOOK_ACTIVE_KEY_ID = "diva-prod-ed25519-2026-01";

export interface WebhookEnvelopePayload {
  eventId: string;
  eventType: string;
  tenantId: string;
  timestamp: string;
  industryContext: string;
  data: unknown;
}

export interface SignedWebhookResult {
  canonicalBody: string;
  payloadHashHex: string;
  signature: string;
  keyId: string;
  timestamp: string;
  signed: boolean;
  headers: Record<string, string>;
}

export function canonicalizeRFC8785(value: any): string {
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

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const normalized = base64.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function arrayBufferToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function signWebhookPayload(
  envelope: WebhookEnvelopePayload,
  env: any
): Promise<SignedWebhookResult> {
  const canonicalBody = canonicalizeRFC8785(envelope);
  const payloadHashHex = await sha256Hex(canonicalBody);
  const privateKeyPemOrB64: string | undefined =
    env?.WEBHOOK_ED25519_PRIVATE_KEY || env?.ATTESTATION_ED25519_PRIVATE_KEY;

  let signature = "SIGNING_KEY_MISSING";
  let signed = false;

  if (privateKeyPemOrB64) {
    const cleanedKey = privateKeyPemOrB64
      .replace(/-----BEGIN PRIVATE KEY-----/g, "")
      .replace(/-----END PRIVATE KEY-----/g, "")
      .replace(/\s+/g, "");

    const keyObj = await crypto.subtle.importKey(
      "pkcs8",
      base64ToArrayBuffer(cleanedKey),
      { name: "Ed25519" },
      false,
      ["sign"]
    );

    const sigBuf = await crypto.subtle.sign(
      "Ed25519",
      keyObj,
      new TextEncoder().encode(canonicalBody)
    );

    signature = arrayBufferToBase64Url(sigBuf);
    signed = true;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "X-Diva-Event-Id": envelope.eventId,
    "X-Diva-Event": envelope.eventType,
    "X-Diva-Tenant-Id": envelope.tenantId,
    "X-Diva-Timestamp": envelope.timestamp,
    "X-Diva-Key-Id": WEBHOOK_ACTIVE_KEY_ID,
    "X-Diva-Algorithm": "Ed25519",
    "X-Diva-Canonicalization": "RFC8785",
    "X-Diva-Payload-Hash": payloadHashHex,
    "X-Diva-Signature": signature,
  };

  return {
    canonicalBody,
    payloadHashHex,
    signature,
    keyId: WEBHOOK_ACTIVE_KEY_ID,
    timestamp: envelope.timestamp,
    signed,
    headers,
  };
}

