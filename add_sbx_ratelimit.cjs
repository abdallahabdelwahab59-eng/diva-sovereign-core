const fs = require("fs");
let code = fs.readFileSync("features/trustCenterEngine.ts", "utf8");

const rateLimitCheck = `const clientIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
      const now = new Date();
      if (env?.DB) {
        const existing: any = await env.DB.prepare(
          "SELECT key_value, expires_at FROM api_keys WHERE tier = 'SANDBOX_60M' AND client_name = ? AND expires_at > ? LIMIT 1"
        ).bind("TrustCenter_Verifier (" + clientIp + ")", now.toISOString()).first().catch(() => null);

        if (existing) {
          return new Response(JSON.stringify({
            success: false,
            error: "RATE_LIMIT_EXCEEDED",
            message: "Only 1 active sandbox token is allowed per IP address per hour.",
            retryAfter: existing.expires_at
          }, null, 2), { status: 429, headers: jsonHeaders });
        }
      }`;

if (!code.includes("RATE_LIMIT_EXCEEDED")) {
  code = code.replace(
    "const clientIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';\n      const now = new Date();",
    rateLimitCheck
  );
  code = code.replace(
    "} catch(e) { alert('Error generating token'); }",
    "} else { out.style.display = 'block'; out.innerHTML = '<div style=\"color:#f87171;\">⚠️ ' + (d.message || d.error) + '</div>'; } } catch(e) { alert('Error generating token'); }"
  );
  fs.writeFileSync("features/trustCenterEngine.ts", code);
  console.log("SANDBOX_IP_RATE_LIMIT_ADDED_OK");
}
