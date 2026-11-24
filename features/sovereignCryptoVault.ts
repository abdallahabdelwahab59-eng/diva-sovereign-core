// =====================================================================
// === DIVA Core Sovereign Crypto Vault & Real AES-GCM-256 Engine    ===
// =====================================================================

export class SovereignCryptoVault {
  /**
   * 🔑 اشتقاق مفتاح تشفير AES-GCM 256-bit حقيقي وبصمته الرقمية SHA-256
   */
  private static async deriveCryptoKey(secretSeed: string): Promise<{ key: CryptoKey; fingerprint: string }> {
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(secretSeed));

    const fingerprint = Array.from(new Uint8Array(hashBuffer))
      .slice(0, 8)
      .map(b => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();

    const key = await crypto.subtle.importKey(
      "raw",
      hashBuffer,
      { name: "AES-GCM" },
      false,
      ["encrypt", "decrypt"]
    );

    return { key, fingerprint: `SHA256-${fingerprint}` };
  }

  /**
   * 🔐 تشفير فعلي باستخدام خوارزمية AES-GCM-256
   */
  static async encryptPayload(
    data: string,
    secretSeed: string = "DIVA_SOVEREIGN_DEFAULT_MASTER_SEED"
  ): Promise<{ cipherText: string; iv: string; keyFingerprint: string; algorithm: string }> {
    const encoder = new TextEncoder();
    const { key, fingerprint } = await SovereignCryptoVault.deriveCryptoKey(secretSeed);

    // توليد متجه تهيئة عشوائي حقيقي (96-bit IV) لكل عملية تشفير
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encryptedBuffer = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      encoder.encode(data)
    );

    const cipherHex = Array.from(new Uint8Array(encryptedBuffer))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    const ivHex = Array.from(iv)
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    return {
      cipherText: cipherHex,
      iv: ivHex,
      keyFingerprint: fingerprint,
      algorithm: "AES-GCM-256-WebCrypto-Verified"
    };
  }

  /**
   * 🔓 فك التشفير الفعلي لإثبات سلامة البيانات واسترجاعها بالمفتاح الصحيح فقط
   */
  static async decryptPayload(
    cipherHex: string,
    ivHex: string,
    secretSeed: string = "DIVA_SOVEREIGN_DEFAULT_MASTER_SEED"
  ): Promise<string> {
    const { key } = await SovereignCryptoVault.deriveCryptoKey(secretSeed);

    const iv = new Uint8Array(ivHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const cipherBytes = new Uint8Array(cipherHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));

    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      cipherBytes
    );

    return new TextDecoder().decode(decryptedBuffer);
  }

  /**
   * 🌐 نقطة نهاية API لخزنة التشفير الفولاذية (تدعم التشفير وفك التشفير الحقيقي)
   */
  static async handleCryptoEndpoint(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);
    const masterSecret = env?.VAULT_MASTER_KEY || env?.RADAR_SECRET_TOKEN || "DIVA_SOVEREIGN_FALLBACK_KEY";

    try {
      let action = url.searchParams.get("action") || "encrypt";
      let payloadText = url.searchParams.get("text") || "";
      let ivParam = url.searchParams.get("iv") || "";

      // دعم استقبال البيانات عبر طلب POST JSON أيضاً
      if (request.method === "POST") {
        const body: any = await request.json().catch(() => ({}));
        action = body.action || action;
        payloadText = body.text || body.cipherText || payloadText;
        ivParam = body.iv || ivParam;
      }

      if (action === "decrypt") {
        if (!payloadText || !ivParam) {
          return new Response(JSON.stringify({ success: false, error: "Missing cipherText or iv for decryption" }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }
        const plainText = await SovereignCryptoVault.decryptPayload(payloadText, ivParam, masterSecret);
        return new Response(JSON.stringify({
          success: true,
          cryptoVaultEngine: "DIVA Sovereign Real AES-GCM-256 Vault",
          vaultStatus: "DECRYPTED_VERIFIED",
          decryptedData: plainText,
          timestamp: Date.now()
        }, null, 2), {
          status: 200,
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
        });
      }

      // التشفير الافتراضي لأي نص مرسل (أو نص افتراضي ديناميكي مع الوقت)
      const targetData = payloadText || `SOVEREIGN_RECORD_VERIFIED_${new Date().toISOString()}`;
      const encryptedResult = await SovereignCryptoVault.encryptPayload(targetData, masterSecret);

      const vaultReport = {
        success: true,
        cryptoVaultEngine: "DIVA Sovereign Real AES-GCM-256 Vault",
        vaultStatus: "LOCKED_AND_ENCRYPTED_REAL",
        inputByteLength: new TextEncoder().encode(targetData).byteLength,
        encryptionMetrics: encryptedResult,
        timestamp: Date.now()
      };

      return new Response(JSON.stringify(vaultReport, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "X-Sovereign-Crypto-Vault": "AES-GCM-256-Live"
        }
      });
    } catch (err: any) {
      return new Response(JSON.stringify({
        success: false,
        error: "Cryptographic operation failed (Invalid key, tampered ciphertext, or malformed IV)"
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
}

