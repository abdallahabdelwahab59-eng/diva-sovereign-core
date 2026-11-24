export const TREASURY_CSS = `
  @import url('https://googleapis.com');
  *{box-sizing:border-box;-webkit-font-smoothing:antialiased}
  body{margin:0;padding:14px;background:#09090B;color:#F4F4F5;font-family:'IBM Plex Sans Arabic','Inter',system-ui,sans-serif;line-height:1.5;font-variant-numeric:tabular-nums}
  .container{max-width:1060px;margin:0 auto}
  .nav-bar{display:flex;gap:6px;overflow-x:auto;padding:6px;background:#121215;border:1px solid #27272A;border-radius:12px;margin-bottom:18px;scrollbar-width:none}
  .nav-bar::-webkit-scrollbar{display:none}
  .nav-btn{flex:0 0 auto;padding:8px 14px;border-radius:8px;font-size:12px;font-weight:600;color:#A1A1AA;cursor:pointer;transition:all 0.15s ease;white-space:nowrap}
  .nav-btn:hover{color:#FAFAFA;background:#1F1F23}
  #tab1:checked ~ .nav-bar label[for="tab1"],
  #tab2:checked ~ .nav-bar label[for="tab2"],
  #tab3:checked ~ .nav-bar label[for="tab3"],
  #tab4:checked ~ .nav-bar label[for="tab4"],
  #tab5:checked ~ .nav-bar label[for="tab5"],
  #tab7:checked ~ .nav-bar label[for="tab7"],
  #tab8:checked ~ .nav-bar label[for="tab8"],
  #tab9:checked ~ .nav-bar label[for="tab9"],
  #tab10:checked ~ .nav-bar label[for="tab10"]{background:#FAFAFA;color:#09090B;font-weight:700}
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
  #tab10:checked ~ #wing_10{display:block;animation:fadeIn 0.18s ease}
  @keyframes fadeIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
  .card{background:#121215;border:1px solid #27272A;border-radius:14px;padding:18px;margin-bottom:14px}
  .card h4{margin:0 0 12px;font-size:14px;font-weight:600;color:#E4E4E7}
  .grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
  .grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
  .lbl{display:block;font-size:12px;font-weight:500;color:#A1A1AA;margin:10px 0 6px}
  input,select{width:100%;height:42px;padding:0 12px;border-radius:10px;border:1px solid #27272A;background:#09090B;color:#FAFAFA;font-size:13px;font-family:inherit;outline:none}
  input:focus,select:focus{border-color:#A1A1AA}
  .btn-primary{width:100%;height:42px;margin-top:14px;background:#FAFAFA;color:#09090B;border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer}
  .btn-primary:hover{opacity:0.92}
  .btn-secondary{background:#18181B;color:#E4E4E7;border:1px solid #27272A;padding:8px 14px;border-radius:9px;font-size:12px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .btn-secondary:hover{background:#27272A}
  .badge{display:inline-flex;align-items:center;padding:3px 9px;border-radius:6px;font-size:11px;font-weight:600;letter-spacing:0.01em}
  .badge-ok{background:rgba(255,255,255,0.05);color:#E4E4E7;border:1px solid #27272A}
  .badge-blk{background:rgba(255,255,255,0.03);color:#A1A1AA;border:1px solid #27272A}
  .res-box{margin-top:14px;padding:14px;background:#18181B;border:1px solid #27272A;border-radius:12px;font-size:13px;line-height:1.7}
  .res-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #27272A}
`;
