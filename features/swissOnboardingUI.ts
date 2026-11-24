async function sha256Hex(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
}
async function hashPw(pw: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const sHex = Array.from(salt).map(x => x.toString(16).padStart(2, "0")).join("");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const d = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, k, 256);
  return `pbkdf2_sha256$100000$${sHex}$${Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, "0")).join("")}`;
}
function genTotp() {
  const a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", b = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b).map(x => a[x % 32]).join("");
}

export async function handleOnboardingApi(req: Request, env: any): Promise<Response> {
  const path = new URL(req.url).pathname;
  if (req.method !== "POST") return new Response(JSON.stringify({ success: false }), { status: 405 });
  try {
    const body = (await req.json()) as any;
    if (path === "/api/onboarding/send-otp") {
      const email = String(body.email || "").trim().toLowerCase();
      const pw = String(body.password || "");
      const fn = String(body.firstName || "").trim();
      const ln = String(body.lastName || "").trim();
      const org = String(body.orgName || "").trim();
      const jur = String(body.jurisdiction || "EU-CENTRAL").trim();
      if (!email.includes("@") || !fn || !org || pw.length < 8) return new Response(JSON.stringify({ success: false, error: "INVALID_INPUT" }), { status: 400 });
      const passwordHash = await hashPw(pw);
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const otpHash = await sha256Hex(email + ":" + code);
      const exp = Math.floor(Date.now() / 1000) + 300;
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_otp_verifications (email TEXT PRIMARY KEY, otp_hash TEXT, payload_json TEXT, expires_at INTEGER)").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_otp_verifications VALUES (?, ?, ?, ?)").bind(email, otpHash, JSON.stringify({ fn, ln, org, jur, passwordHash }), exp).run();
      const r = await fetch("https://resend.com", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY.trim()}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "DIVA Security <concierge@diva-core.com>",
          to: [email],
          subject: `[${code}] DIVA Core Verification Code`,
          html: `<div style="font-family:sans-serif;background:#08090c;color:#fff;padding:24px;border-radius:12px"><h3>DIVA CORE // SWISS VERIFICATION</h3><p>رمز التحقق الخاص بك (صالح 5 دقائق):</p><div style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#2dd4bf">${code}</div></div>`
        })
      });
      return new Response(JSON.stringify({ success: r.ok }), { status: r.ok ? 200 : 502, headers: { "Content-Type": "application/json" } });
    }
    if (path === "/api/onboarding/verify-otp") {
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim();
      const row = await env.DB.prepare("SELECT * FROM diva_otp_verifications WHERE email = ?").bind(email).first();
      if (!row || Number(row.expires_at) < Math.floor(Date.now() / 1000) || (await sha256Hex(email + ":" + code)) !== row.otp_hash) {
        return new Response(JSON.stringify({ success: false, error: "INVALID_OTP" }), { status: 401 });
      }
      const meta = JSON.parse(row.payload_json || "{}");
      const tenantId = "tnt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
      const totpSecret = genTotp();
      const sess = "sess_" + crypto.randomUUID().replace(/-/g, "");
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_enterprise_accounts (id TEXT PRIMARY KEY, tenant_id TEXT, email TEXT UNIQUE, full_name TEXT, org_name TEXT, jurisdiction TEXT, password_hash TEXT, totp_secret TEXT, created_at TEXT DEFAULT (datetime('now')))").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_enterprise_accounts (id, tenant_id, email, full_name, org_name, jurisdiction, password_hash, totp_secret) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("usr_" + crypto.randomUUID().slice(0, 8), tenantId, email, `${meta.fn} ${meta.ln}`.trim(), meta.org, meta.jur, meta.passwordHash, totpSecret).run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_tenants (tenant_id, tier, status, updated_at) VALUES (?, ?, 'ACTIVE', datetime('now'))").bind(tenantId, meta.jur || "EU-CENTRAL").run().catch(() => {});
      await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind(email).run().catch(() => {});
      return new Response(JSON.stringify({ success: true, totpSecret }), {
        status: 200,
        headers: { "Content-Type": "application/json", "Set-Cookie": `diva_session=${sess}|${tenantId}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400` }
      });
    }
    return new Response(JSON.stringify({ success: false }), { status: 404 });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}

export function renderSwissOnboardingPage(req: Request): Response {
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const html = `<!DOCTYPE html><html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>DIVA Core • Swiss Onboarding</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(45,212,191,0.12),transparent 60%),radial-gradient(circle at 50% 0%,#11151d,#050609 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 14px}.sh{width:100%;max-width:520px}.nav,.sw{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:12px;margin-bottom:14px;font-size:12px}.nav{background:rgba(14,16,22,.9);border:1px solid rgba(255,255,255,.08)}.nav a{color:#94A3B8;text-decoration:none;font-weight:600}.sw{background:rgba(45,212,191,.06);border:1px solid rgba(45,212,191,.22);color:#CBD5E1;justify-content:flex-start;gap:10px}.cr{width:22px;height:22px;border-radius:6px;background:rgba(45,212,191,0.14);border:1px solid rgba(45,212,191,0.35);color:#2DD4BF;display:inline-flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}.cd{background:linear-gradient(165deg,rgba(16,18,24,.95),rgba(9,10,14,.98));border:1px solid rgba(255,255,255,.1);border-top:1px solid rgba(45,212,191,.38);border-radius:20px;backdrop-filter:blur(16px);padding:22px 18px;box-shadow:0 20px 50px rgba(0,0,0,.75)}.st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px}.sp{padding:8px;border-radius:10px;text-align:center;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);font-family:'JetBrains Mono',monospace;font-size:11px;color:#64748B}.sp.on{background:rgba(45,212,191,.1);border-color:rgba(45,212,191,.35);color:#2DD4BF;font-weight:700}h1{margin:0 0 6px;font-size:19px}.sub{margin:0 0 18px;font-size:12.5px;color:#94A3B8;line-height:1.5}.fl{margin-bottom:13px}label{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#CBD5E1;margin-bottom:5px}.tp{font-family:inherit;font-size:10.5px;font-weight:600;color:#5EEAD4;background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.24);padding:2px 9px;border-radius:999px;letter-spacing:0.3px}input,select{width:100%;padding:11.5px 14px;border-radius:11px;background:rgba(7,9,13,0.9);border:1px solid rgba(255,255,255,.11);color:#F8FAFC;font-size:13.5px;font-family:inherit;outline:none;transition:border-color .2s,box-shadow .2s,background .2s}input:hover,select:hover{border-color:rgba(255,255,255,.22)}input:focus,select:focus{border-color:#2DD4BF;background:#090C12;box-shadow:0 0 0 3px rgba(45,212,191,.12)}.r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.btn{width:100%;padding:13px;border-radius:11px;border:none;cursor:pointer;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;font-weight:700;font-size:14px;font-family:inherit;margin-top:6px;display:block;text-align:center;text-decoration:none}.tm{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08);font-size:11.5px;color:#94A3B8;line-height:1.6}.tm a{color:#2DD4BF;text-decoration:none}.sc{background:#07090D;border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:14px;margin:12px 0;font-family:'JetBrains Mono',monospace;font-size:15px;letter-spacing:2px;text-align:center}.er{color:#F87171;font-size:12px;margin-top:8px;display:none}</style></head>
  <body><div class="sh">
  <div style="text-align:center;margin-bottom:20px;">
    <div style="font-size:64px;font-weight:800;letter-spacing:-1.8px;text-shadow:0 0 38px rgba(45,212,191,0.22);background:linear-gradient(135deg,#FFFFFF 0%,#CBD5E1 65%,#2DD4BF 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.15;">DIVA Core</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:13.5px;font-weight:600;letter-spacing:2.4px;color:#CBD5E1;margin-top:8px;text-transform:uppercase;">Sovereign Edge Cloud &amp; Enterprise Governance</div>
  </div><div class="nav"><span style="color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;">DIVA CORE // AUTH GATE</span><div style="display:flex;align-items:center;gap:14px;"><a href="/login?lang=${lang}" style="color:#2DD4BF;">${isAr ? "تسجيل الدخول" : "Sign In"}</a><span style="color:rgba(255,255,255,.15)">|</span><a href="/signup?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a></div></div>
  <div class="sw"><span id="shield-emblem" class="cr" style="font-family:'JetBrains Mono',monospace;font-size:13px;">D</span><span>${isAr ? "بنية سحابية معزولة وتشفير متكامل لحماية بيانات المؤسسات" : "ISOLATED TENANT ARCHITECTURE • END-TO-END CRYPTOGRAPHIC PROTECTION"}</span></div>
  <div class="cd"><div class="st"><div class="sp on" id="s1">01 // ${isAr ? "الحساب" : "ACCOUNT"}</div><div class="sp" id="s2">02 // ${isAr ? "رمز البريد" : "OTP"}</div><div class="sp" id="s3">03 // ${isAr ? "التحقق الثنائي" : "2FA"}</div></div>
  <div id="p1"><h1>${isAr ? "إنشاء حساب مؤسسي جديد" : "Create Enterprise Account"}</h1><p class="sub">${isAr ? "أدخل بيانات منشأتك وكلمة المرور، ثم تحقق من بريدك الإلكتروني لتفعيل حسابك." : "Enter your organization details and password, then verify your email."}</p>
  <div class="fl"><label><span>${isAr ? "نطاق حفظ البيانات السيادي" : "Sovereign Jurisdiction"}</span><span class="tp">${isAr ? "معيار ISO-27001" : "ISO-27001 CERTIFIED"}</span></label><select id="jur"><option value="EU-CENTRAL">${isAr ? "النطاق الأوروبي (EU-Central)" : "Europe Region (EU-Central)"}</option><option value="MENA-SOV">${isAr ? "الشرق الأوسط السيادي (MENA)" : "Middle East Sovereign (MENA)"}</option><option value="NA-ISO">${isAr ? "أمريكا الشمالية (NA-ISO)" : "North America (NA-ISO)"}</option></select></div>
  <div class="r2"><div class="fl"><label><span>${isAr ? "الاسم الأول" : "First Name"}</span></label><input id="fn"/></div><div class="fl"><label><span>${isAr ? "اسم العائلة" : "Last Name"}</span></label><input id="ln"/></div></div>
  <div class="fl"><label><span>${isAr ? "اسم المنشأة" : "Organization"}</span></label><input id="org"/></div>
  <div class="fl"><label><span>${isAr ? "البريد الإلكتروني" : "Email"}</span><span class="tp">${isAr ? "بريد مؤسسي معتمد" : "ENTERPRISE EMAIL"}</span></label><input id="em" type="email" dir="ltr" placeholder="name@company.com"/></div>
  <div class="r2"><div class="fl"><label><span>${isAr ? "كلمة المرور" : "Password"}</span></label><div style="position:relative;"><input id="pw" type="password" dir="ltr" placeholder="••••••••" style="padding-inline-end:38px;"/><button type="button" onclick="togglePw()" style="position:absolute;top:50%;inset-inline-end:10px;transform:translateY(-50%);background:none;border:none;color:#64748B;cursor:pointer;font-size:13px;padding:2px;" title="Show/Hide" onmouseover="this.style.color='#2DD4BF'" onmouseout="this.style.color='#64748B'"><svg id="eye-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg></button></div><div style="height:3px;border-radius:3px;background:rgba(255,255,255,.07);margin-top:6px;overflow:hidden;"><div id="pw-bar" style="height:100%;width:0%;transition:width .25s,background .25s;"></div></div></div><div class="fl"><label><span>${isAr ? "تأكيد كلمة المرور" : "Confirm"}</span></label><input id="cpw" type="password" dir="ltr" placeholder="••••••••"/></div></div>
  <button class="btn" id="b1" onclick="sendOtp()">${isAr ? "متابعة التفعيل وتوثيق الهوية" : "Continue & Verify Identity"}</button><div class="er" id="e1"></div>
  <div style="text-align:center;margin-top:14px;font-size:12px;color:#94A3B8;">${isAr ? "لديك حساب مؤسسي بالفعل؟" : "Already have an enterprise account?"} <a href="/login?lang=${lang}" style="color:#2DD4BF;text-decoration:none;font-weight:700;">${isAr ? "تسجيل الدخول" : "Sign in"}</a></div><div class="tm"><strong style="color:#E2E8F0">${isAr ? "شروط الاستخدام وحماية البيانات:" : "Terms of Use:"}</strong> ${isAr ? 'بمتابعتك فإنك توافق على شروط الخدمة وعزل بيانات منشأتك بالكامل.' : 'By continuing you agree to the Terms of Service.'}</div></div>
  <div id="p2" style="display:none"><h1>${isAr ? "أدخل رمز التحقق (6 أرقام)" : "Enter 6-Digit Code"}</h1><p class="sub" id="d2"></p><div class="fl"><label><span>${isAr ? "الرمز المرسل لبريدك" : "6-Digit Code"}</span><span class="tp">${isAr ? "صالح 5 دقائق" : "VALID 5 MIN"}</span></label><input id="otp" dir="ltr" maxlength="6" placeholder="000000" style="text-align:center;font-family:'JetBrains Mono',monospace;font-size:22px;letter-spacing:8px"/></div><button class="btn" id="b2" onclick="verOtp()">${isAr ? "تأكيد الرمز وإنشاء الحساب" : "Confirm & Create Account"}</button><div class="er" id="e2"></div></div>
  <div id="p3" style="display:none"><h1>${isAr ? "تم تفعيل حسابك بنجاح" : "Account Activated"}</h1><p class="sub">${isAr ? "أضف رمز المصادقة في تطبيق Google Authenticator لحماية دخولك إلى الخزينة:" : "Add this setup key to Google Authenticator:"}</p><div class="sc" id="totp" dir="ltr"></div><a href="/?lang=${lang}" class="btn">${isAr ? "الدخول إلى مساحة العمل ←" : "Enter Workspace →"}</a></div></div></div>
  <script>["fn","ln","org","em","pw","cpw","otp"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("input",()=>{el.style.border="1px solid rgba(255,255,255,.12)";el.style.boxShadow="none";});});function togglePw(){let show=false;["pw","cpw"].forEach(id=>{const el=document.getElementById(id);if(el){show=el.type==="password";el.type=show?"text":"password";}});const ic=document.getElementById("eye-ico");if(ic)ic.innerHTML=show?'<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>':'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>';}
  const pwInput=document.getElementById("pw"),pwBar=document.getElementById("pw-bar");
  if(pwInput&&pwBar){pwInput.addEventListener("input",()=>{const v=pwInput.value;let sc=0;if(v.length>=8)sc+=35;if(/[A-Z]/.test(v)&&/[a-z]/.test(v))sc+=25;if(/[0-9]/.test(v))sc+=20;if(/[^A-Za-z0-9]/.test(v))sc+=20;pwBar.style.width=Math.min(100,sc)+"%";pwBar.style.background=sc<40?"#EF4444":sc<80?"#F59E0B":"#2DD4BF";});}
  const isAr=${isAr};async function sendOtp(){const e=document.getElementById("e1"),b=document.getElementById("b1");e.style.display="none";const pw=document.getElementById("pw").value,cpw=document.getElementById("cpw").value,body={jurisdiction:document.getElementById("jur").value,firstName:document.getElementById("fn").value.trim(),lastName:document.getElementById("ln").value.trim(),orgName:document.getElementById("org").value.trim(),email:document.getElementById("em").value.trim(),password:pw};const pwEl=document.getElementById("pw"),cpwEl=document.getElementById("cpw"),sh=document.getElementById("shield-emblem");
    pwEl.style.borderColor="";pwEl.style.boxShadow="";cpwEl.style.borderColor="";cpwEl.style.boxShadow="";
    if(pw.length<8||pw!==cpw){
      pwEl.style.border="1px solid #EF4444";pwEl.style.boxShadow="0 0 12px rgba(239,68,68,0.4)";
      cpwEl.style.border="1px solid #EF4444";cpwEl.style.boxShadow="0 0 12px rgba(239,68,68,0.4)";
      if(sh){sh.style.background="linear-gradient(135deg,#EF4444,#B91C1C)";sh.style.color="#FFF";sh.style.boxShadow="0 0 14px rgba(239,68,68,0.5)";}
      return;
    }
    ["fn","org","em"].forEach(id=>{const el=document.getElementById(id);if(el&&(!el.value.trim()||(id==="em"&&!el.value.includes("@")))){el.style.border="1px solid #EF4444";el.style.boxShadow="0 0 12px rgba(239,68,68,0.4)";}});
    if(!body.firstName||!body.orgName||!body.email.includes("@")){
      if(sh){sh.style.background="linear-gradient(135deg,#EF4444,#B91C1C)";sh.style.color="#FFF";sh.style.boxShadow="0 0 14px rgba(239,68,68,0.5)";}
      return;
    }b.disabled=true;try{const r=await fetch("/api/onboarding/send-otp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok||!d.success)throw 0;document.getElementById("p1").style.display="none";document.getElementById("p2").style.display="block";document.getElementById("s1").classList.remove("on");document.getElementById("s2").classList.add("on");document.getElementById("d2").textContent=(isAr?"تم إرسال 6 أرقام إلى: ":"Sent 6 digits to: ")+body.email}catch{e.textContent=isAr?"تعذر الإرسال، راجع البريد وحاول مجدداً.":"Failed to send code.";e.style.display="block"}finally{b.disabled=false}}async function verOtp(){const e=document.getElementById("e2"),b=document.getElementById("b2");e.style.display="none";const email=document.getElementById("em").value.trim(),code=document.getElementById("otp").value.trim();b.disabled=true;try{const r=await fetch("/api/onboarding/verify-otp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,code})});const d=await r.json();if(!r.ok||!d.success)throw 0;document.getElementById("p2").style.display="none";document.getElementById("p3").style.display="block";document.getElementById("s2").classList.remove("on");document.getElementById("s3").classList.add("on");document.getElementById("totp").textContent=d.totpSecret}catch{e.textContent=isAr?"الرمز غير صحيح أو منتهي الصلاحية.":"Invalid or expired code.";e.style.display="block"}finally{b.disabled=false}}</script></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export function renderExternalGatewayPage(req: Request): Response {
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const html = `<!DOCTYPE html><html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>DIVA CORE • Sovereign Gateway</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% 0%,#121722 0%,#050608 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px}.box{width:100%;max-width:480px;background:linear-gradient(165deg,rgba(16,18,24,.96),rgba(8,9,13,.99));border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:28px 22px;box-shadow:0 24px 60px rgba(0,0,0,.85);text-align:center}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;font-size:12px}.top a{color:#94A3B8;text-decoration:none;font-weight:600}.tag{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.25);color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;margin-bottom:16px}h1{margin:0 0 10px;font-size:23px;line-height:1.35}p{margin:0 0 24px;font-size:13.5px;color:#94A3B8;line-height:1.65}.btns{display:flex;flex-direction:column;gap:12px}.b1{padding:14px;border-radius:12px;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;font-weight:700;font-size:14.5px;text-decoration:none}.b2{padding:13px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#F8FAFC;font-weight:600;font-size:14px;text-decoration:none}.ft{margin-top:22px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08);font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#64748B}</style></head>
  <body><div class="box"><div class="top"><span style="font-family:'JetBrains Mono',monospace;color:#2DD4BF;font-weight:700;">DIVA CORE</span><a href="/?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a></div>
  <div class="tag">● SWISS-GRADE ZERO-TRUST PERIMETER</div>
  <h1>${isAr ? "البوابة السيادية للحوسبة والرقابة المالية" : "Sovereign Edge & Financial Control Gateway"}</h1>
  <p>${isAr ? "الوصول إلى لوحة القيادة والرادارات الحية مقتصر على المنشآت المسجلة والموثقة عبر التحقق الثنائي (OTP + 2FA)." : "Access to the live telemetry command center and isolated workspaces is restricted to verified enterprise accounts."}</p>
  <div class="btns"><a href="/signup?lang=${lang}" class="b1">${isAr ? "إنشاء حساب مؤسسي جديد" : "Create Enterprise Account"}</a><a href="/login?lang=${lang}" class="b2">${isAr ? "تسجيل الدخول للمنشآت المسجلة" : "Enterprise Sign In"}</a></div>
  <div class="ft">AES-256-GCM • PBKDF2 • RFC-6238 2FA PROTECTED</div></div></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
