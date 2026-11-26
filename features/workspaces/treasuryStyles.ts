export const TREASURY_CSS = `
  @import url('https://googleapis.com');
  *{box-sizing:border-box;-webkit-font-smoothing:antialiased}
  body{margin:0;padding:16px;background:#050706;color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',system-ui,sans-serif;line-height:1.6;font-variant-numeric:tabular-nums}
  .container{max-width:1120px;margin:0 auto}
  .box{max-width:460px;width:100%;background:linear-gradient(165deg,#111815 0%,#070a09 60%,#030404 100%) !important;border:1px solid rgba(52,211,153,0.24) !important;border-top:2px solid rgba(110,231,183,0.48) !important;border-bottom:3px solid #000000 !important;padding:30px;border-radius:18px !important;box-shadow:inset 0 1.5px 1px rgba(255,255,255,0.1),0 8px 0 #010202,0 20px 40px rgba(0,0,0,0.95) !important}
  .nav-bar{display:flex;gap:8px;overflow-x:auto;padding:8px;background:linear-gradient(180deg,#0d1210 0%,#060807 100%);border:1px solid rgba(52,211,153,0.2);border-top-color:rgba(110,231,183,0.35);border-radius:14px;margin-bottom:20px;scrollbar-width:none;box-shadow:0 6px 18px rgba(0,0,0,0.85)}
  .nav-bar::-webkit-scrollbar{display:none}
  .nav-btn{flex:0 0 auto;padding:8px 15px;border-radius:999px;font-size:12px;font-weight:700;color:#CBD5E1;background:linear-gradient(180deg,#181e1c 0%,#070908 100%);border:1px solid rgba(255,255,255,0.16);border-top-color:rgba(255,255,255,0.32);cursor:pointer;transition:all 0.18s ease;white-space:nowrap;box-shadow:0 3px 0 #000,0 5px 10px rgba(0,0,0,0.8)}
  .nav-btn:hover{color:#FFFFFF;border-color:rgba(110,231,183,0.4);transform:translateY(-1px)}
  #tab1:checked ~ .nav-bar label[for="tab1"],
  #tab2:checked ~ .nav-bar label[for="tab2"],
  #tab3:checked ~ .nav-bar label[for="tab3"],
  #tab4:checked ~ .nav-bar label[for="tab4"],
  #tab5:checked ~ .nav-bar label[for="tab5"],
  #tab7:checked ~ .nav-bar label[for="tab7"],
  #tab8:checked ~ .nav-bar label[for="tab8"],
  #tab9:checked ~ .nav-bar label[for="tab9"],
  #tab10:checked ~ .nav-bar label[for="tab10"]{background:linear-gradient(180deg,#0f261e 0%,#050e0b 100%) !important;border:1px solid rgba(52,211,153,0.52) !important;border-top-color:rgba(167,243,208,0.82) !important;color:#6EE7B7 !important;font-weight:700;box-shadow:inset 0 1px 1px rgba(167,243,208,0.22),0 3px 0 #000,0 0 14px rgba(16,185,129,0.2) !important}
  .wing{display:none}
  #tab1:checked ~ #wing_1,
  #tab2:checked ~ #wing_2,
  #tab3:checked ~ #wing_3,
  #tab4:checked ~ #wing_4,
  #tab5:checked ~ #wing_5,
  #tab6:checked ~ #wing_6,
  #tab7:checked ~ #wing_7,
  #tab8:checked ~ #wing_8,
  #tab9:checked ~ #wing_9,
  #tab10:checked ~ #wing_10{display:block;animation:fadeIn 0.2s ease}
  @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
  .card{background:linear-gradient(165deg,#121916 0%,#080c0a 60%,#030404 100%);border:1px solid rgba(52,211,153,0.2);border-top:1.5px solid rgba(110,231,183,0.42);border-bottom:2.5px solid #000000;border-radius:16px;padding:20px;margin-bottom:16px;box-shadow:inset 0 1px 1px rgba(255,255,255,0.09),0 5px 0 #010202,0 14px 28px rgba(0,0,0,0.92)}
  .card h4{margin:0 0 14px;font-size:15px;font-weight:700;color:#F8FAFC;display:flex;align-items:center;justify-content:space-between}
  .grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
  .grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
  .lbl{display:block;font-size:12px;font-weight:600;color:#94A3B8;margin:10px 0 6px}
  input,select{width:100%;height:44px;padding:0 13px;border-radius:11px;border:1px solid rgba(255,255,255,0.12);border-top:1.5px solid #000000;background:#040605;color:#F8FAFC;font-size:13px;font-family:inherit;outline:none;box-shadow:inset 0 2px 6px rgba(0,0,0,0.9)}
  input:focus,select:focus{border-color:rgba(52,211,153,0.55);box-shadow:inset 0 2px 6px rgba(0,0,0,0.9),0 0 12px rgba(16,185,129,0.18)}
  .btn-primary{width:100%;height:46px;margin-top:14px;background:linear-gradient(180deg,#123529 0%,#06140f 100%) !important;color:#6EE7B7 !important;border:1px solid rgba(52,211,153,0.55) !important;border-top:1.5px solid rgba(167,243,208,0.8) !important;border-bottom:2px solid #000000 !important;border-radius:12px !important;font-size:13.5px;font-weight:700;cursor:pointer;box-shadow:inset 0 1px 1px rgba(167,243,208,0.28),0 4px 0 #000,0 8px 18px rgba(0,0,0,0.9) !important;transition:all 0.18s ease}
  .btn-primary:hover{transform:translateY(-1px);box-shadow:inset 0 1px 1px rgba(167,243,208,0.4),0 5px 0 #000,0 0 18px rgba(16,185,129,0.28) !important}
  .btn-secondary{background:linear-gradient(180deg,#1b211f 0%,#070908 100%);color:#E2E8F0;border:1px solid rgba(255,255,255,0.22);border-top-color:rgba(255,255,255,0.42);border-bottom:2px solid #000;padding:9px 15px;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 3px 0 #000,0 6px 12px rgba(0,0,0,0.85)}
  .btn-secondary:hover{border-color:rgba(110,231,183,0.45);color:#6EE7B7}
  .badge{display:inline-flex;align-items:center;padding:4px 11px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.01em}
  .badge-ok{background:linear-gradient(180deg,#0b1914 0%,#050c09 100%);color:#6EE7B7;border:1px solid rgba(52,211,153,0.38)}
  .badge-blk{background:#090c0b;color:#94A3B8;border:1px solid rgba(255,255,255,0.14)}
  .res-box{margin-top:14px;padding:15px;background:#030504;border:1px solid rgba(255,255,255,0.08);border-top:1.5px solid #000;border-radius:12px;font-size:13px;line-height:1.7;box-shadow:inset 0 3px 9px rgba(0,0,0,0.95)}
  .res-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.08)}
`;
