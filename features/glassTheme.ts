export const GLASS_CSS = `
@import url('https://googleapis.com');
:root { --bg-dark:#05080b; --emerald:#10b981; --teal:#2dd4bf; --orange:#f97316; --glass:rgba(16,24,32,0.62); --border:rgba(255,255,255,0.11); }
* { box-sizing:border-box; }
body {
  margin:0; min-height:100vh; color:#f8fafc; font-family:'Cairo','Inter',sans-serif;
  background:
    radial-gradient(circle at 50% 0%, rgba(16,185,129,0.22) 0%, transparent 48%),
    radial-gradient(circle at 50% 100%, rgba(217,119,6,0.24) 0%, transparent 52%),
    linear-gradient(180deg, #060d0b 0%, #05080c 50%, #0d0907 100%);
  padding-bottom:130px; overflow-x:hidden;
}
.star-grid { position:fixed; inset:0; pointer-events:none; opacity:0.25; background-image:radial-gradient(rgba(45,212,191,0.4) 1px, transparent 1px); background-size:44px 44px; }
.container { max-width:960px; margin:0 auto; padding:24px 18px; position:relative; z-index:2; }
.hero-title { font-size:clamp(34px,6vw,52px); font-weight:800; letter-spacing:-0.02em; margin:8px 0 4px; text-align:center; background:linear-gradient(180deg,#ffffff 30%,#cbd5e1 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
.hero-sub { font-family:'Inter',sans-serif; font-size:11px; letter-spacing:0.28em; color:#94a3b8; text-align:center; margin-bottom:14px; }
.sla-box {
  margin:14px auto 30px; max-width:340px; padding:16px 24px; text-align:center;
  background:linear-gradient(180deg,rgba(20,32,30,0.75),rgba(10,16,18,0.85));
  border:1px solid rgba(45,212,191,0.25); border-radius:22px;
  box-shadow:0 20px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12);
}
.glass-tile {
  background:linear-gradient(160deg,rgba(22,32,38,0.68) 0%,rgba(12,17,22,0.82) 100%);
  backdrop-filter:blur(22px); -webkit-backdrop-filter:blur(22px);
  border:1px solid var(--border); border-radius:24px; padding:22px;
  box-shadow:0 16px 36px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1);
  transition:transform .25s ease, border-color .25s ease; cursor:pointer;
}
.glass-tile:hover { transform:translateY(-3px); border-color:rgba(45,212,191,0.45); }
.icon-glow {
  width:46px; height:46px; border-radius:14px; display:flex; align-items:center; justify-content:center;
  background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); color:#34d399;
  box-shadow:0 0 20px rgba(16,185,129,0.2);
}
.btn-glow {
  background:linear-gradient(180deg,#fb923c 0%,#ea580c 100%); color:#fff; border:none;
  border-radius:999px; padding:10px 22px; font-family:'Cairo',sans-serif; font-weight:700; font-size:14px;
  box-shadow:0 6px 22px rgba(234,88,12,0.45), inset 0 1px 0 rgba(255,255,255,0.35); cursor:pointer;
}
.floating-dock {
  position:fixed; bottom:16px; left:50%; transform:translateX(-50%); width:min(94%,460px); z-index:90;
  background:rgba(18,22,26,0.78); backdrop-filter:blur(24px); -webkit-backdrop-filter:blur(24px);
  border:1px solid rgba(255,255,255,0.14); border-radius:26px; padding:10px 18px;
  box-shadow:0 20px 50px rgba(0,0,0,0.8);
}
`;
