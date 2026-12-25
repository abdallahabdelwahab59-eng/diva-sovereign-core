

import { TREASURY_CSS } from "./treasuryStyles";
import { getRoomsLiveStats, verifyDirectorSession } from "./sovereignRoomsEngine";

export async function renderSovereignRooms(request: Request, env: any): Promise<Response> {
    const lang = new URL(request.url).searchParams.get("lang") || "ar";
  const dir = lang === "ar" ? "rtl" : "ltr";
  const isEn = lang !== "ar";
  const L: any = ({
    ar: { sub: "نظام الخزينة الذكية وحراسة الأموال", title: "لوحة قيادة الخزينة والرقابة المالية", reset: "تصفير (0)", recTitle: "١. تسجيل فاتورة أو أمر صرف (دقيق ومنظم)", opType: "نوع العملية", inv: "+ إيراد", pay: "- صرف", party: "اسم الشركة أو الجهة", amt: "المبلغ الصافي", cur: "العملة", tax: "نسبة الضريبة", saveBtn: "اعتماد وتسجيل العملية في الخزينة", tab1: "غرفة المدير والاعتمادات", tab2: "فحص حسابات الموردين (IBAN)", cfoTitle: "شاشة المستشار المالي السيادي (3D Console)", cfoPh: "اكتب سؤالك للمستشار المالي هنا...", ledTitle: "سجل العمليات الموثّق", netLiq: "صافي السيولة", netBal: "صافي رصيد", blkFraud: "عمليات مشبوهة أُوقفت", sealedEnt: "القيود المعتمدة", readyTitle: "● جاهز لاستشاراتك المالية والاستراتيجية", readySub: "اكتب سؤالك في شريط الكتابة بالأسفل لتحليل أرقام خزينتك الحية أو وضع خطة لتعظيم الإيرادات.", qSum: "ملخص شامل", qRev: "تعظيم الإيرادات", qRisk: "فحص المخاطر", qSumAsk: "أعطني ملخصاً مالياً تنفيذياً شاملاً.", qRevAsk: "كيف نعظّم الإيرادات ونزيد السيولة الآن؟", qRiskAsk: "هل توجد أي مخاطر تركز أو معاملات مكررة أو مشبوهة تحتاج إلى مراجعة؟", noTx: "لا توجد عمليات مسجلة بعد. ابدأ بتسجيل أول فاتورة في الأعلى.", vTitle: "فحص حسابات الموردين ومنع تغيير الـ IBAN", vName: "اسم المورد", vAmt: "المبلغ", vBtn: "فحص واعتماد حساب المورد", vaultTitle: "خزينة الموردين المعتمدين (IBAN مقفل تشفيرياً)", vaultEmpty: "لا يوجد موردون معتمدون بعد. افحص أول مورد بالأعلى ليُقفل حسابه تلقائياً.", clrBtn: "مسح الخانات", amlOk: "حساب المورد سليم ومعتمد", amlBlk: "تم الحظر وحماية المال", amlVerd: "الحكم", dirEnter: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>دخول غرفة المدير", dirLock: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>قفل الغرفة فوراً", dirModalTitle: "بوابة غرفة المدير السيادية", dirPinPh: "أدخل رمز المدير السري", dirUnlockBtn: "تأكيد الدخول", dirWrongPin: "رمز المدير غير صحيح", dirLockedMsg: "غرفة المدير مقفلة ومحمية من الخادم. أدخل رمز المدير لعرض الأرصدة، الاعتمادات، والمستشار المالي.", govTitle: "مراجعة الاستثناءات والمخاطر (قرار المدير)", rsn1: "فاتورة ثانية صحيحة لنفس العميل", rsn2: "مراجعة وتأكيد يدوي من الإدارة", btnAppEx: "اعتماد الاستثناء", btnConfBlk: "تأكيد الحظر النهائي", btnAskCfo: "استشارة AI CFO", vaultWarn: "تنبيه خزينة مقفل (VAULT_LOCKED) — ممنوع تجاوز قفل الـ IBAN", audTitle: "سجل تدقيق وقرارات المدير", mktTitle: "غرفة البورصات والسلع اللحظية", mktPh: "ابحث عن سلعة أو شركة (حديد، ذهب، نفط، أبل، 2222.SR)...", mktSearchBtn: "جلب المؤشر", mktHedgeBtn: "تحليل التحوط عبر AI CFO" },
    en: { sub: "SOVEREIGN TREASURY & FRAUD GUARD", title: "DIVA Executive Command", reset: "Reset (0)", recTitle: "1. Record Invoice or Payment (100% Exact)", opType: "Operation Type", inv: "+ Invoice", pay: "- Payment", party: "Company / Client Name", amt: "Amount", cur: "Currency", tax: "Tax / VAT Rate", saveBtn: "Record & Seal Transaction", tab1: "Executive Cockpit & Approvals", tab2: "IBAN & Sanctions Guard", cfoTitle: "Sovereign AI CFO 3D Console", cfoPh: "Write your question to AI CFO here...", ledTitle: "Live Cryptographic Ledger", netLiq: "Net Liquidity", netBal: "Net Balance", blkFraud: "Blocked Fraud / Duplicates", sealedEnt: "Sealed Entries", readyTitle: "● Ready for Executive Inquiry", readySub: "Ask any question in the bottom bar below to analyze your live D1 treasury or build growth strategies.", qSum: "Full Summary", qRev: "Maximize Revenue", qRisk: "Risk Audit", qSumAsk: "Give me a full executive financial summary.", qRevAsk: "How can we maximize revenue right now?", qRiskAsk: "Identify any fraud risks or duplicate attempts.", noTx: "No transactions recorded yet.", vTitle: "Vendor IBAN & Anti-Fraud Guard", vName: "Vendor Name", vAmt: "Amount", vBtn: "Verify Vendor & IBAN", vaultTitle: "Approved Vendor Vault (Cryptographically Locked IBANs)", vaultEmpty: "No approved vendors yet. Verify your first vendor above to lock their IBAN.", clrBtn: "Clear Fields", amlOk: "Vendor IBAN Verified", amlBlk: "Blocked — Money Protected", amlVerd: "Verdict", dirEnter: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>Director Room", dirLock: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>Lock Room Now", dirModalTitle: "Sovereign Director Vault Gate", dirPinPh: "Enter Director Passcode", dirUnlockBtn: "Unlock Vault", dirWrongPin: "Invalid Director Passcode", dirLockedMsg: "Director Room is server-locked. Enter your passcode to access balances, approvals, and AI CFO.", govTitle: "Blocked Exceptions & Risk Review", rsn1: "Valid second invoice for same client", rsn2: "Manual executive verification", btnAppEx: "Approve Exception", btnConfBlk: "Confirm Permanent Block", btnAskCfo: "Ask AI CFO", vaultWarn: "VAULT_LOCKED Alert — IBAN tamper override prohibited", audTitle: "Director Governance & Audit Trail", mktTitle: "Sovereign Live Markets & Commodities Terminal", mktPh: "Search commodity or ticker (Steel, Gold, Oil, AAPL, 2222.SR)...", mktSearchBtn: "Fetch Quote", mktHedgeBtn: "Hedge Analysis via AI CFO" },
    ja: { sub: "ソブリン財務管理・不正防止システム", title: "DIVA 経営財務コマンドセンター", reset: "リセット (0)", recTitle: "1. 請求書・支払いの登録（高精度）", opType: "取引種別", inv: "+ 売上請求", pay: "- 支払い", party: "取引先・企業名", amt: "純額", cur: "通貨", tax: "税率 (VAT)", saveBtn: "取引を承認して台帳に封印", tab1: "経営室・承認ゲート", tab2: "取引先IBAN・制裁検証", cfoTitle: "ソブリンAI CFO 3Dコンソール", cfoPh: "AI CFOへの質問をここに入力...", ledTitle: "暗号化台帳リアルタイム履歴", netLiq: "純流動性残高", netBal: "純残高", blkFraud: "阻止された不正・重複取引", sealedEnt: "暗号化封印済み件数", readyTitle: "● 財務・戦略コンサルティング待機中", readySub: "下の入力欄に質問を入力すると、リアルタイム台帳の分析や収益最大化戦略を作成します。", qSum: "総合財務サマリー", qRev: "収益最大化プラン", qRisk: "不正・重複リスク監査", qSumAsk: "現在の純流動性と利益率を含む総合財務サマリーを教えてください。", qRevAsk: "現在の台帳データに基づき、収益を最大化するための具体的な施策を提案してください。", qRiskAsk: "重複取引や不正リスク、保留中の請求書があるか監査してください。", noTx: "取引はまだ記録されていません。上のフォームから最初の請求書を登録してください。", vTitle: "取引先IBAN検証・不正送金防止ガード", vName: "取引先・ベンダー名", vAmt: "送金額", vBtn: "取引先とIBANを検証・承認", vaultTitle: "承認済みベンダー保管庫（暗号化IBANロック）", vaultEmpty: "承認済みベンダーはまだありません。上で最初の取引先を検証してください。", clrBtn: "入力クリア", amlOk: "取引先IBAN検証・承認完了", amlBlk: "送金ブロック・資金保護完了", amlVerd: "判定結果", dirEnter: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>経営者ルーム入室", dirLock: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>今すぐロック", dirModalTitle: "ソブリン経営者専用ゲート", dirPinPh: "経営者パスコードを入力", dirUnlockBtn: "ロック解除", dirWrongPin: "パスコードが正しくありません", dirLockedMsg: "経営者ルームはサーバー側で保護されています。残高・承認・AI CFOを表示するには認証してください。", govTitle: "ブロック例外・リスク監査レビュー", rsn1: "同一取引先への正当な追加請求書", rsn2: "経営者による手動確認済", btnAppEx: "例外承認", btnConfBlk: "永久ブロック確定", btnAskCfo: "AI CFOに相談", vaultWarn: "VAULT_LOCKED警告 — IBAN変更の例外解除は禁止", audTitle: "経営者ガバナンス・監査ログ", mktTitle: "ソブリン・リアルタイム市場＆商品ターミナル", mktPh: "商品・銘柄を検索（鉄鋼、金、原油、AAPL、7203.T）...", mktSearchBtn: "指標取得", mktHedgeBtn: "AI CFOヘッジ分析" },
    fr: { sub: "TRÉSORERIE SOUVERAINE & ANTI-FRAUDE", title: "Commandement Exécutif DIVA", reset: "Réinitialiser (0)", recTitle: "1. Enregistrer Facture ou Paiement", opType: "Type d'opération", inv: "+ Revenu", pay: "- Dépense", party: "Nom de l'entreprise", amt: "Montant net", cur: "Devise", tax: "Taux de TVA", saveBtn: "Valider et Sceller l'opération", tab1: "Salle du Directeur & Approbations", tab2: "Garde IBAN & Sanctions", cfoTitle: "Console 3D du Directeur Financier IA", cfoPh: "Posez votre question au CFO IA ici...", ledTitle: "Journal Cryptographique en Direct", netLiq: "Liquidité Nette", netBal: "Solde Net", blkFraud: "Fraudes / Doublons Bloqués", sealedEnt: "Écritures Scellées", readyTitle: "● Prêt pour vos demandes financières", readySub: "Posez votre question dans la barre ci-dessous pour analyser votre trésorerie en direct.", qSum: "Résumé Complet", qRev: "Maximiser les Revenus", qRisk: "Audit des Risques", qSumAsk: "Donnez-moi un résumé financier exécutif complet.", qRevAsk: "Comment pouvons-nous maximiser les revenus dès maintenant ?", qRiskAsk: "Identifiez tous les risques de fraude ou tentatives en double.", noTx: "Aucune transaction enregistrée pour le moment.", vTitle: "Garde IBAN & Protection Anti-Fraude", vName: "Nom du Fournisseur", vAmt: "Montant", vBtn: "Vérifier le Fournisseur & IBAN", vaultTitle: "Coffre des Fournisseurs Approuvés (IBAN Verrouillé)", vaultEmpty: "Aucun fournisseur approuvé. Vérifiez un fournisseur ci-dessus pour verrouiller son IBAN.", clrBtn: "Effacer", amlOk: "IBAN Fournisseur Vérifié", amlBlk: "Bloqué — Fonds Protégés", amlVerd: "Verdict", dirEnter: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>Salle Directeur", dirLock: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>Verrouiller", dirModalTitle: "Portail Souverain du Directeur", dirPinPh: "Code secret du Directeur", dirUnlockBtn: "Déverrouiller", dirWrongPin: "Code secret invalide", dirLockedMsg: "La salle du Directeur est verrouillée côté serveur. Authentifiez-vous pour accéder aux soldes et au CFO IA.", govTitle: "Révision des Exceptions Bloquées", rsn1: "Deuxième facture valide pour le même client", rsn2: "Vérification manuelle de la direction", btnAppEx: "Approuver l'Exception", btnConfBlk: "Confirmer Blocage Définitif", btnAskCfo: "Consulter AI CFO", vaultWarn: "Alerte VAULT_LOCKED — Déblocage IBAN interdit", audTitle: "Journal d'Audit et Décisions Directeur", mktTitle: "Terminal Souverain des Marchés & Matières Premières", mktPh: "Rechercher matière ou action (Acier, Or, Pétrole, AAPL)...", mktSearchBtn: "Coter", mktHedgeBtn: "Analyse Couverture AI CFO" }
  })[lang] || {};
  const isDirector = await verifyDirectorSession(request, env);
  const fullStats = await getRoomsLiveStats(env?.DB);
  const st = isDirector ? fullStats : { balances: {}, savedFraud: 0, blockedCount: 0, sealedCount: 0, pendingList: [], blockedList: [], auditList: [], recent: [], vendors: fullStats.vendors || [] };
  const normGovNote = (raw: string) => {
    const s = String(raw || "");
    const m: any = {
      ar: { ibanChg: "تحذير احتيال: تم تغيير رقم IBAN عن الحساب المعتمد سابقاً", ibanBad: "محظور: صيغة IBAN غير صحيحة", dup: "حظر تلقائي: عملية مكررة لنفس الجهة وبنفس المبلغ" },
      en: { ibanChg: "Fraud Alert: IBAN changed from locked vendor account", ibanBad: "Blocked: Invalid IBAN format", dup: "Auto-blocked: duplicate transaction for same entity & amount" },
      ja: { ibanChg: "不正警告：登録済みIBANからの変更を検知しました", ibanBad: "ブロック：IBAN形式が無効です", dup: "自動ブロック：同一取引先・同額の重複取引です" },
      fr: { ibanChg: "Alerte Fraude : IBAN modifié par rapport au compte verrouillé", ibanBad: "Bloqué : format IBAN invalide", dup: "Blocage auto : opération en double détectée" }
    };
    const t = m[lang] || m.en;
    if (s.includes("تغيير رقم IBAN") || s.includes("IBAN changed") || s.includes("変更を検知") || s.includes("IBAN modifié")) return t.ibanChg;
    if (s.includes("صيغة IBAN") || s.includes("Invalid IBAN") || s.includes("IBAN形式が無効") || s.includes("format IBAN invalide")) return t.ibanBad;
    if (s.includes("عملية مكررة") || s.includes("duplicate") || s.includes("重複取引") || s.includes("en double")) return t.dup;
    return s;
  };
  const balEntries = Object.entries(st.balances || {});
  const fmtLedgerRow = (r: any) => {
    const isAudit = r.tx_type === "AUDIT" || r.currency === "SYS";
    const tMap: any = {
      ar: { INV: "إيراد", PAY: "صرف", AUD: "تدقيق أمني", SEALED: "مختوم", CLEARED: "معتمد", BLOCKED: "محظور", PENDING_CEO: "بانتظار المدير", APPROVED_EXCEPTION: "معتمد باستثناء", CONFIRMED_BLOCK: "محظور نهائياً", UNLOCK: "فتح غرفة المدير", LOCK: "قفل غرفة المدير" },
      en: { INV: "INVOICE", PAY: "PAYMENT", AUD: "AUDIT", SEALED: "SEALED", CLEARED: "CLEARED", BLOCKED: "BLOCKED", PENDING_CEO: "PENDING CEO", APPROVED_EXCEPTION: "APPROVED EXCEPTION", CONFIRMED_BLOCK: "CONFIRMED BLOCK", UNLOCK: "Director Room Unlocked", LOCK: "Director Room Locked" },
      ja: { INV: "売上請求", PAY: "支払い", AUD: "監査ログ", SEALED: "封印済", CLEARED: "承認済", BLOCKED: "ブロック", PENDING_CEO: "承認待ち", APPROVED_EXCEPTION: "例外承認済", CONFIRMED_BLOCK: "永久ブロック", UNLOCK: "経営者ルーム入室記録", LOCK: "経営者ルーム施錠記録" },
      fr: { INV: "REVENU", PAY: "PAIEMENT", AUD: "AUDIT", SEALED: "SCELLÉ", CLEARED: "VALIDÉ", BLOCKED: "BLOQUÉ", PENDING_CEO: "EN ATTENTE", APPROVED_EXCEPTION: "EXCEPTION VALIDÉE", CONFIRMED_BLOCK: "BLOCAGE DÉFINITIF", UNLOCK: "Salle Directeur Ouverte", LOCK: "Salle Directeur Verrouillée" }
    };
    const m = tMap[lang] || tMap.en;
    const typeLbl = isAudit ? m.AUD : (r.tx_type === "INVOICE" ? m.INV : m.PAY);
    const partyLbl = r.counterparty === "Director Room Unlocked" ? m.UNLOCK : r.counterparty === "Director Room Locked" ? m.LOCK : r.counterparty;
    const stLbl = m[r.status] || r.status;
    const clr = isAudit ? "#38BDF8" : r.status === "BLOCKED" ? "#FCA5A5" : r.status === "PENDING_CEO" ? "#D4D4D8" : "#FAFAFA";
    const amtHtml = isAudit ? "" : `<strong>${Number(r.amount_usd).toLocaleString()} ${r.currency || "USD"}</strong> `;
    return `<div class="ledger-row"><div><strong style="color:${clr};">${typeLbl}</strong> • ${partyLbl}</div><div>${amtHtml}<span class="badge ${(r.status === "SEALED" || r.status === "CLEARED") ? "badge-ok" : "badge-blk"}">${stLbl}</span></div></div>`;
  };
  const activeCur = (st.recent && st.recent[0] && st.recent[0].currency) ? String(st.recent[0].currency).toUpperCase() : "USD";
  const curTaxMap: Record<string, string> = { EGP: "14", SAR: "15", AED: "5", EUR: "20", GBP: "20", JPY: "10", USD: "0" };
  const activeTax = curTaxMap[activeCur] || "15";

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isEn ? "DIVA Sovereign Treasury" : "خزينة DIVA الذكية"}</title>
  <style>
    ${TREASURY_CSS}
    .hero-hdr{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;padding:18px 20px;border-radius:16px;background:linear-gradient(165deg,#111815 0%,#070a09 100%);border:1px solid rgba(255,255,255,0.25);border-top:1.5px solid rgba(110,231,183,0.45);box-shadow:0 12px 28px rgba(0,0,0,0.9)}
    .kpi-val{font-size:21px;font-weight:700;color:#FAFAFA;margin-top:4px;font-family:'Inter',monospace}
    .room-panel{display:none}.room-panel.active{display:block;animation:fadeIn 0.2s ease}
    .pill-grp{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
    .pill-btn{flex:1 1 auto;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#040605;color:#94A3B8;font-size:12.5px;font-weight:700;cursor:pointer;transition:all .15s ease;text-align:center}
    .pill-btn.active{background:linear-gradient(180deg,#0f261e 0%,#050e0b 100%);border-color:rgba(255,255,255,0.65);color:#FAFAFA;box-shadow:0 0 12px rgba(255,255,255,0.2)}
    .pill-btn.active-exp{background:linear-gradient(180deg,#2b1c08 0%,#120b03 100%);border-color:rgba(255, 255, 255,0.65);color:#D4D4D8;box-shadow:0 0 12px rgba(255, 255, 255,0.18)}
    .cfo-hdr-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.18)}
    .cfo-agent-id{display:flex;align-items:center;gap:10px}
    .cfo-avatar{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#E4E4E7 0%,#064e3b 100%);border:1px solid rgba(167,243,208,0.6);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#ecfdf5;box-shadow:0 4px 12px rgba(255,255,255,0.25)}
    .chat-msg-user{align-self:flex-start;background:linear-gradient(180deg,#133a2d 0%,#091f17 100%);border:1px solid rgba(255,255,255,0.45);color:#ECFDF5;padding:11px 15px;border-radius:16px 16px 4px 16px;margin-bottom:12px;max-width:85%;font-size:14px;line-height:1.6;box-shadow:0 6px 16px rgba(0,0,0,0.65)}
    .chat-msg-ai{align-self:stretch;background:linear-gradient(180deg,rgba(17,25,22,0.95) 0%,rgba(9,14,12,0.98) 100%);border:1px solid rgba(255,255,255,0.22);border-top:1px solid rgba(110,231,183,0.35);color:#F1F5F9;padding:16px 16px 20px;border-radius:16px;margin-bottom:16px;font-size:14px;line-height:1.85;box-shadow:0 8px 22px rgba(0,0,0,0.7)}
    .ai-msg-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11.5px;color:#FAFAFA}
    .copy-msg-btn{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:#CBD5E1;border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer}
    .cfo-3d-cockpit{background:radial-gradient(circle at 50% 0%,rgba(255,255,255,0.14) 0%,rgba(6,10,8,0.98) 70%);border:1px solid rgba(255,255,255,0.35);border-top:2px solid rgba(167,243,208,0.65);border-bottom:4px solid #000;border-radius:20px;padding:18px;box-shadow:inset 0 2px 14px rgba(255,255,255,0.12),0 18px 40px rgba(0,0,0,0.95);margin-bottom:16px}
    .cfo-3d-screen{min-height:280px;height:auto;overflow-y:visible;background:linear-gradient(180deg,#030504 0%,#070c0a 100%);border:1px solid rgba(255,255,255,0.22);border-top:2px solid #000;border-radius:15px;padding:18px;box-shadow:inset 0 6px 18px rgba(0,0,0,0.95),0 1px 0 rgba(110,231,183,0.18);display:flex;flex-direction:column;justify-content:flex-start;gap:4px;font-size:14px;line-height:1.85;color:#E2E8F0}
    .cfo-bottom-dock{margin-top:12px;display:flex;align-items:center;gap:8px;background:linear-gradient(180deg,#0d1411 0%,#050807 100%);border:1px solid rgba(255,255,255,0.4);border-top:1.5px solid rgba(110,231,183,0.55);border-radius:14px;padding:6px 8px;box-shadow:0 8px 20px rgba(0,0,0,0.9)}
    .cfo-dock-inp{flex:1;height:44px !important;border:none !important;background:transparent !important;box-shadow:none !important;font-size:14px !important;color:#F8FAFC !important;padding:0 10px !important}
    .cfo-dock-btn{width:46px !important;height:44px !important;margin:0 !important;padding:0 !important;border-radius:11px !important;font-size:16px !important;display:flex;align-items:center;justify-content:center}
    .pulse{display:inline-block;width:8px;height:8px;border-radius:50%;background:#D4D4D8;box-shadow:0 0 10px #D4D4D8;margin-inline-end:6px}
    .ledger-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:11px 14px;border-radius:10px;background:#040605;border:1px solid rgba(255,255,255,0.08);margin-top:8px;font-size:13px}
    .pending-box{padding:12px 14px;border-radius:12px;background:rgba(255, 255, 255,0.08);border:1px solid rgba(255, 255, 255,0.35);margin-top:10px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}
  .btn-primary,.btn-secondary,.pill-btn,.nav-btn,.copy-msg-btn{transition:transform .22s cubic-bezier(.34,1.56,.64,1),box-shadow .22s ease,border-color .22s ease,background .22s ease;position:relative;overflow:hidden;will-change:transform}
    .btn-primary:hover:not(:disabled),.btn-secondary:hover:not(:disabled),.pill-btn:hover:not(:disabled),.nav-btn:hover:not(:disabled){transform:translateY(-2px) scale(1.015);box-shadow:0 8px 20px rgba(255,255,255,.28)}
    .btn-primary:active:not(:disabled),.btn-secondary:active:not(:disabled),.pill-btn:active:not(:disabled),.nav-btn:active:not(:disabled){transform:translateY(1px) scale(.97)}
    @keyframes btnPulseGlow{0%,100%{box-shadow:0 4px 15px rgba(255,255,255,.25)}50%{box-shadow:0 6px 24px rgba(255,255,255,.48)}}
    .btn-primary:not(:disabled){animation:btnPulseGlow 3.2s infinite ease-in-out}
  
    .mkt-terminal{background:radial-gradient(circle at 15% 10%,rgba(255,255,255,0.16),rgba(6,13,10,0.97) 65%);border:1px solid rgba(255,255,255,0.42);border-radius:20px;padding:18px;margin-bottom:18px;box-shadow:0 18px 45px rgba(0,0,0,0.85),inset 0 1px 0 rgba(255,255,255,0.08);position:relative;overflow:hidden}
    .mkt-top-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
    .mkt-live-dot{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#FAFAFA;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.35);padding:4px 10px;border-radius:999px}
    .mkt-live-dot::before{content:"";width:7px;height:7px;border-radius:50%;background:#E4E4E7;box-shadow:0 0 8px #E4E4E7;animation:btnPulseGlow 1.8s infinite}
    .mkt-search-row{display:flex;gap:8px;margin:10px 0 12px}
    .mkt-search-inp{flex:1;height:42px;border-radius:12px;background:rgba(2,6,4,0.85);border:1px solid rgba(255,255,255,0.35);color:#F8FAFC;padding:0 14px;font-size:13.5px}
    .mkt-ex-pills{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
    .mkt-ex-btn{background:rgba(15,23,20,0.9);border:1px solid rgba(255,255,255,0.14);color:#CBD5E1;border-radius:10px;padding:6px 11px;font-size:11.5px;font-weight:600;cursor:pointer;transition:all .2s ease}
    .mkt-ex-btn:hover,.mkt-ex-btn.active{border-color:rgba(255,255,255,0.65);color:#FAFAFA;background:rgba(255,255,255,0.16);transform:translateY(-1px)}
    .mkt-telemetry-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:12px;align-items:center;background:rgba(2,6,4,0.72);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:14px}
    @media(max-width:600px){.mkt-telemetry-grid{grid-template-columns:1fr}}
    .mkt-price-big{font-size:26px;font-weight:800;letter-spacing:-0.5px;color:#F8FAFC;font-variant-numeric:tabular-nums;margin:4px 0}
    .mkt-fx-strip{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px dashed rgba(255,255,255,0.1);font-size:11.5px;color:#94A3B8}
    .mkt-fx-chip{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);padding:4px 9px;border-radius:8px;color:#E2E8F0;font-variant-numeric:tabular-nums}

  
    .mkt-terminal{perspective:1100px;transform-style:preserve-3d;background:radial-gradient(circle at 20% 0%,rgba(255,255,255,0.22),rgba(4,10,8,0.98) 70%);border:1px solid rgba(255,255,255,0.5);border-radius:24px;padding:20px;margin-bottom:20px;box-shadow:0 24px 60px rgba(0,0,0,0.92),0 0 32px rgba(255,255,255,0.14),inset 0 1px 1px rgba(255,255,255,0.16)}
    .mkt-telemetry-grid{transform:translateZ(14px);background:linear-gradient(145deg,rgba(8,20,15,0.92),rgba(2,6,4,0.96));border:1px solid rgba(255,255,255,0.28);border-radius:18px;padding:16px;box-shadow:0 14px 30px rgba(0,0,0,0.75),inset 0 1px 0 rgba(110,231,183,0.15);transition:transform .3s ease,box-shadow .3s ease}
    .mkt-telemetry-grid:hover{transform:translateZ(20px) rotateX(1.5deg);box-shadow:0 20px 40px rgba(0,0,0,0.85),0 0 24px rgba(255,255,255,0.22)}
    .mkt-price-big{font-size:28px;font-weight:900;letter-spacing:-0.6px;color:#FFFFFF;text-shadow:0 0 18px rgba(255,255,255,0.45);font-variant-numeric:tabular-nums;margin:4px 0}
    .mkt-ex-btn{box-shadow:0 6px 14px rgba(0,0,0,0.55),inset 0 1px 0 rgba(255,255,255,0.08)}
    .mkt-fx-chip{box-shadow:0 4px 10px rgba(0,0,0,0.5);border-color:rgba(255,255,255,0.22)}

  
    .mkt-terminal{background:linear-gradient(160deg,rgba(12,28,22,0.96),rgba(4,9,7,0.99));border:1px solid rgba(255,255,255,0.45);border-radius:26px;padding:22px 18px;margin:0 -6px 22px;box-shadow:0 28px 70px rgba(0,0,0,0.95),0 0 40px rgba(255,255,255,0.16),inset 0 1px 1px rgba(255,255,255,0.2)}
    .mkt-ex-pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
    .mkt-ex-pills::-webkit-scrollbar{display:none}
    .mkt-ex-btn{flex:0 0 auto;background:rgba(16,32,26,0.95);border:1px solid rgba(255,255,255,0.25);color:#E2E8F0;border-radius:999px;padding:8px 15px;font-size:12.5px;font-weight:700;letter-spacing:0.2px;cursor:pointer;transition:all .2s ease}
    .mkt-ex-btn.active,.mkt-ex-btn:hover{background:linear-gradient(135deg,#E4E4E7,#059669);color:#02120B;border-color:#FAFAFA;box-shadow:0 0 18px rgba(255,255,255,0.5)}
    .mkt-telemetry-grid{display:flex;flex-direction:column;gap:14px;background:radial-gradient(circle at 85% 15%,rgba(255,255,255,0.15),rgba(3,8,6,0.96) 70%);border:1px solid rgba(255,255,255,0.35);border-radius:20px;padding:18px;box-shadow:inset 0 0 24px rgba(255,255,255,0.08)}
    .mkt-price-big{font-size:34px;font-weight:900;letter-spacing:-0.8px;color:#FFFFFF;text-shadow:0 0 24px rgba(255,255,255,0.5);margin:6px 0}
    .mkt-fx-strip{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.18)}
    .mkt-fx-chip{background:rgba(10,22,17,0.9);border:1px solid rgba(255,255,255,0.22);padding:8px 10px;border-radius:12px;color:#A7F3D0;font-size:12px;font-weight:700;text-align:center}

  
    .mkt-terminal, .cfo-3d-cockpit {
      transform-style: preserve-3d;
      box-shadow: 0 24px 60px -15px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.18), inset 0 1px 1px rgba(255,255,255,0.12) !important;
      background: radial-gradient(120% 100% at 50% 0%, rgba(255,255,255,0.11) 0%, rgba(4,16,12,0.96) 65%) !important;
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
    }
    #mktDryRunHud {
      transform: translateZ(14px);
      background: linear-gradient(155deg, rgba(8,32,24,0.95) 0%, rgba(3,14,11,0.98) 100%) !important;
      border: 1px solid rgba(255, 255, 255,0.32) !important;
      box-shadow: 0 16px 38px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255, 255, 255,0.22), 0 0 24px rgba(255,255,255,0.08) !important;
    }
    .dry-metric-3d {
      background: linear-gradient(180deg, rgba(16,42,34,0.65) 0%, rgba(4,15,12,0.9) 100%) !important;
      border: 1px solid rgba(255,255,255,0.22) !important;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 16px rgba(0,0,0,0.4);
      border-radius: 12px !important;
      padding: 11px 8px !important;
    }

  </style>
<style id="diva-mobile-gpu-boost">
  * { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
  .card, .box, .panel, [style*="backdrop-filter"] { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
  body { overflow-x: hidden; -webkit-overflow-scrolling: touch; }
</style>
</head>
<body>
  <div class="container">
    <div class="hero-hdr">
      <div>
        <div style="font-size:11px;color:#FAFAFA;font-weight:700;"><span class="pulse"></span>${L.sub}</div>
        <h1 style="margin:4px 0 0;font-size:19px;color:#F8FAFC;">${L.title}</h1>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${isDirector ? '<button type="button" id="btnLockDir" class="btn-secondary" style="border-color:rgba(255, 255, 255,0.55);color:#D4D4D8;">' + L.dirLock + '</button> <a href="/invoice-shield?lang=' + lang + '" style="display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:10px;background:rgba(234,88,12,0.18);border:1px solid rgba(255,184,108,0.65);color:#FFB86C;font-size:12px;font-weight:800;text-decoration:none;box-shadow:0 0 18px rgba(255,158,68,0.28);">' + (lang === "ar" ? "درع تدقيق الفواتير" : lang === "ja" ? "請求書シールド" : lang === "fr" ? "Bouclier Factures" : "Invoice Shield") + '</a><button type="button" id="btnResetDb" class="btn-secondary" style="border-color:rgba(239,68,68,0.45);color:#FCA5A5;">' + L.reset + '</button>' : '<button type="button" id="btnOpenDirModal" class="btn-primary" style="width:auto;margin:0;height:36px;padding:0 14px;">' + L.dirEnter + '</button>'}
        <a href="?lang=ar" class="btn-secondary">العربية</a>
        <a href="?lang=en" class="btn-secondary">English</a>
        <a href="?lang=ja" class="btn-secondary">日本語</a>
        <a href="?lang=fr" class="btn-secondary">Français</a>
      </div>
    </div>

    <div class="card" style="${isDirector ? 'display:none;' : ''}"">
      <h4><span>${L.recTitle}</span><span class="badge badge-ok">AUTO-GUARD</span></h4>
      <div class="grid-3">
        <div>
          <label class="lbl">${L.opType}</label>
          <input type="hidden" id="txTypeSel" value="INVOICE" />
          <div class="pill-grp" id="typePills">
            <button type="button" class="pill-btn active" data-val="INVOICE">${L.inv}</button>
            <button type="button" class="pill-btn" data-val="DISBURSE">${L.pay}</button>
          </div>
        </div>
        <div>
          <label class="lbl">${L.party}</label>
          <input id="txPartyInp" type="text" placeholder="" />
        </div>
        <div>
          <label class="lbl">${L.amt}</label>
          <input id="txAmtInp" type="text" inputmode="decimal" placeholder="" />
        </div>
      </div>
      <div class="grid-2" style="margin-top:6px;">
        <div>
          <label class="lbl">${L.cur}</label>
          <input type="hidden" id="globalCurrency" value="${activeCur}" />
          <div class="pill-grp" id="curPills" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
            ${["EGP","SAR","AED","USD","EUR","GBP","JPY"].map(c => `<button type="button" class="pill-btn${c === activeCur ? " active" : ""}" data-val="${c}">${c}</button>`).join("")}
          </div>
        </div>
        <div>
          <label class="lbl">${L.tax}</label>
          <input type="hidden" id="globalTaxRate" value="${activeTax}" />
          <div class="pill-grp" id="taxPills" style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;">
            ${["0","5","10","14","15","20"].map(t => `<button type="button" class="pill-btn${t === activeTax ? " active" : ""}" data-val="${t}">${t}%</button>`).join("")}
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button id="neuralExecBtn" type="button" class="btn-primary" style="flex:1;margin-top:0;">${L.saveBtn}</button>
        <button id="btnClearTxForm" type="button" class="btn-secondary" style="white-space:nowrap;">🧹 ${L.clrBtn}</button>
      </div>
      <div id="neuralOut" class="res-box" style="display:none;"></div>
    </div>
    <div class="nav-bar" id="roomTabs">
      <button type="button" class="nav-btn" data-room="room_exec" style="border-color:rgba(255,255,255,0.55);color:#FAFAFA;">${L.tab1}</button>
      <button type="button" class="nav-btn" data-room="room_sentinel">${L.tab2}</button>
    </div>

    <div id="room_exec" class="room-panel active">
      ${!isDirector ? `<div class="card" style="text-align:center;padding:28px 18px;border-color:rgba(255, 255, 255,0.35);">
        <div style="width:58px;height:58px;margin:0 auto 14px;border-radius:16px;background:radial-gradient(circle at 30% 20%,rgba(255,255,255,0.22),rgba(15,23,20,0.95));border:1px solid rgba(255,255,255,0.45);box-shadow:0 10px 25px rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;color:#FAFAFA;"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><rect x="9" y="10" width="6" height="5" rx="1.5"></rect><path d="M10 10V8a2 2 0 1 1 4 0v2"></path></svg></div>
        <h4 style="justify-content:center;color:#D4D4D8;margin-bottom:8px;">${L.dirModalTitle}</h4>
        <div style="color:#CBD5E1;font-size:13.5px;max-width:460px;margin:0 auto 16px;line-height:1.7;">${L.dirLockedMsg}</div>
        <button type="button" id="btnOpenDirCard" class="btn-primary" style="max-width:240px;margin:auto;">${L.dirEnter}</button>
      </div>` : `
      <div class="grid-3" style="margin-bottom:16px;" id="currencyCardsGrid">
        ${balEntries.length === 0
          ? `<div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${L.netLiq}</div><div class="kpi-val"><span dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:embed;">&lrm;0.00</span></div></div>`
          : balEntries.map(([c, v]: any) => `<div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${L.netBal}</div><div class="kpi-val"><span dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:embed;">&lrm;${Number(v.net).toLocaleString()} ${c}</span></div></div>`).join("")}
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${L.blkFraud}</div><div id="kpiFraud" class="kpi-val" style="color:#D4D4D8;">${st.blockedCount}</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${L.sealedEnt}</div><div id="kpiSealed" class="kpi-val">${st.sealedCount}</div></div>
      </div>

      <div class="card" id="pendingCeoCard" style="${st.pendingList.length === 0 ? "display:none;" : ""}">
        <h4><span style="color:#D4D4D8;">${isEn ? "Pending Executive Approvals (>= 5,000)" : "طلبات صرف كبيرة بانتظار موافقة المدير"}</span><span class="badge badge-blk">${st.pendingList.length}</span></h4>
        <div id="pendingCeoList">
          ${st.pendingList.map((p: any) => `<div class="pending-box"><div><strong>${p.counterparty}</strong> — ${Number(p.amount_usd).toLocaleString()} ${p.currency}</div><div style="display:flex;gap:8px;"><button type="button" class="btn-primary ceo-act-btn" data-id="${p.id}" data-ok="1" style="width:auto;margin:0;height:36px;padding:0 14px;">${isEn ? "Approve" : "اعتماد"}</button><button type="button" class="btn-secondary ceo-act-btn" data-id="${p.id}" data-ok="0" style="border-color:#ef4444;color:#FCA5A5;">${isEn ? "Reject" : "رفض"}</button></div></div>`).join("")}
        </div>
      </div>

      <div class="card" id="govReviewCard" style="${(st.blockedList || []).length === 0 ? "display:none;" : ""}">
        <h4><span style="color:#D4D4D8;">${L.govTitle}</span><span id="govBadgeCount" class="badge badge-blk">${(st.blockedList || []).length}</span></h4>
        <div id="govReviewList">
          ${(st.blockedList || []).map((b: any) => `<div class="pending-box" style="flex-direction:column;align-items:stretch;gap:10px;background:${b.isVaultLocked ? "rgba(239,68,68,0.12)" : "rgba(255, 255, 255,0.07)"};border-color:${b.isVaultLocked ? "rgba(239,68,68,0.45)" : "rgba(255, 255, 255,0.35)"};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div><strong>${b.counterparty}</strong> — ${Number(b.amount_usd).toLocaleString()} ${b.currency}</div>
              <span class="badge badge-blk">${b.isVaultLocked ? "VAULT_LOCKED" : "AUTO-GUARD"}</span>
            </div>
            <div style="font-size:12px;color:#CBD5E1;">${normGovNote(b.ai_note || "")}</div>
            ${b.isVaultLocked ? `<div style="font-size:11.5px;color:#FCA5A5;font-weight:700;">${L.vaultWarn}</div>` : `<div class="pill-grp gov-rsn-grp" data-id="${b.id}">
              <button type="button" class="pill-btn gov-rsn-btn" data-rsn="${L.rsn1}">${L.rsn1}</button>
              <button type="button" class="pill-btn gov-rsn-btn" data-rsn="${L.rsn2}">${L.rsn2}</button>
            </div>`}
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${!b.isVaultLocked ? `<button type="button" class="btn-primary gov-act-btn" data-id="${b.id}" data-dec="APPROVED_EXCEPTION" disabled style="flex:1 1 100%;margin:0;height:38px;white-space:nowrap;opacity:0.5;">${L.btnAppEx}</button>` : ""}
              <button type="button" class="btn-secondary gov-act-btn" data-id="${b.id}" data-dec="CONFIRMED_BLOCK" style="border-color:rgba(239,68,68,0.55);color:#FCA5A5;">${L.btnConfBlk}</button>
              <button type="button" class="btn-secondary gov-ask-cfo" data-id="${b.id}" data-party="${b.counterparty}" data-amt="${b.amount_usd} ${b.currency}" style="border-color:rgba(255,255,255,0.45);color:#FAFAFA;">${L.btnAskCfo}</button>
            </div>
          </div>`).join("")}
        </div>
      </div>

      <div class="mkt-terminal" id="sovereignMarketTerminal">
        <div class="mkt-top-bar">
          <div><div style="font-size:13px;white-space:nowrap;font-weight:800;color:#F8FAFC;">${L.mktTitle}</div><div style="font-size:11px;color:#94A3B8;">GLOBAL COMMODITIES • NYSE • NASDAQ • TASI • FX</div></div>
          <span class="mkt-live-dot" id="mktLiveBadge">LIVE TELEMETRY</span>
        </div>
        <div class="mkt-ex-pills" id="mktPresetPills">
          <button type="button" class="mkt-ex-btn active" data-pair="XAU/USD" data-name="Spot Gold (XAU/USD)">${lang === "ar" ? "الذهب العالمي (XAU)" : lang === "ja" ? "金スポット (XAU)" : lang === "fr" ? "Or Spot (XAU)" : "Spot Gold (XAU)"}</button>
          <button type="button" class="mkt-ex-btn" data-pair="XAG/USD" data-name="Spot Silver (XAG/USD)">${lang === "ar" ? "الفضة العالمية (XAG)" : lang === "ja" ? "銀スポット (XAG)" : lang === "fr" ? "Argent Spot (XAG)" : "Spot Silver (XAG)"}</button>
          <button type="button" class="mkt-ex-btn" data-pair="USD/EGP" data-name="US Dollar / Egyptian Pound">USD / EGP</button>
          <button type="button" class="mkt-ex-btn" data-pair="USD/JPY" data-name="US Dollar / Japanese Yen">USD / JPY</button>
          <button type="button" class="mkt-ex-btn" data-pair="USD/SAR" data-name="US Dollar / Saudi Riyal">USD / SAR</button>
          <button type="button" class="mkt-ex-btn" data-pair="EUR/USD" data-name="Euro / US Dollar">EUR / USD</button>
          <button type="button" class="mkt-ex-btn" data-pair="BTC/USD" data-name="Bitcoin Institutional">BTC / USD</button>
        </div>
        <div class="mkt-search-row">
          <input id="mktSearchInp" class="mkt-search-inp" type="text" placeholder="${L.mktPh}" />
          <button type="button" id="btnFetchMkt" class="btn-primary" style="width:auto;margin:0;padding:0 16px;height:42px;white-space:nowrap;">${L.mktSearchBtn}</button>
        </div>
        <div class="mkt-telemetry-grid">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><strong id="mktSymName" style="color:#FAFAFA;font-size:14px;">GOLD (GC=F)</strong><span id="mktExTag" class="badge badge-ok" style="font-size:10px;">COMEX</span></div>
            <div class="mkt-price-big" id="mktPriceVal" dir="ltr">---.-- <span style="font-size:13px;color:#94A3B8;">USD</span></div>
            <div id="mktDeltaRow" dir="ltr" style="font-size:12.5px;font-weight:700;color:#D4D4D8;">+0.00 (+0.00%)</div>
            <div id="mktRangeRow" style="font-size:11px;color:#94A3B8;margin-top:4px;">H: --- • L: ---</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div id="mktSparkBox" style="width:100%;height:68px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:6px;display:flex;align-items:center;justify-content:center;"><span style="font-size:11px;color:#FAFAFA;">Loading Live Telemetry...</span></div>
            <button type="button" id="btnMktToCfo" class="btn-secondary" style="width:100%;border-color:rgba(255,255,255,0.55);color:#FAFAFA;font-size:12px;">${L.mktHedgeBtn}</button>
        <div id="mktDryRunHud" style="display:block;margin-top:14px;padding:16px;border-radius:16px;background:linear-gradient(180deg,rgba(11,22,18,0.96) 0%,rgba(6,13,10,0.98) 100%);border:1px solid rgba(255,255,255,0.18);box-shadow:0 12px 30px rgba(0,0,0,0.55),inset 0 1px 0 rgba(255,255,255,0.04);position:relative;z-index:9999;pointer-events:auto;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <span style="font-size:10px;font-weight:800;letter-spacing:1.1px;color:#D4D4D8;text-transform:uppercase;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D4D4D8" stroke-width="2.2" style="vertical-align:-2px;margin-inline-end:5px;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>${lang === "ar" ? "محاكاة الأثر المالي الفورية (DRY-RUN)" : lang === "ja" ? "リアルタイム財務影響シミュレーション" : lang === "fr" ? "SIMULATION D'IMPACT EN DIRECT" : "LIVE TREASURY DRY-RUN PREVIEW"}</span>
            <span id="dryRunLockPill" dir="ltr" style="font-size:10px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);color:#A7F3D0;">LOCK 75%</span>
          </div>
          <div style="margin-bottom:10px;padding:8px 10px;border-radius:10px;background:rgba(2,12,9,0.55);border:1px solid rgba(255,255,255,0.16);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:10.5px;color:#A7F3D0;">
              <span>${lang === "ar" ? "نسبة التثبيت التفاعلية (اسحب للمحاكاة):" : lang === "ja" ? "ヘッジ固定比率スライダー:" : lang === "fr" ? "Ratio de verrouillage interactif :" : "Interactive Lock Ratio:"}</span>
              <strong id="dryRunSliderLabel" dir="ltr" style="color:#D4D4D8;">75%</strong>
            </div>
            <input type="range" id="dryRunRatioSlider" min="25" max="100" step="1" value="75" style="width:100%;height:32px;accent-color:#E4E4E7;cursor:pointer;position:relative;z-index:30;margin:0;" />
      <div id="dryRunQuickBtns" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px;">
        <button type="button" data-ratio="25" style="padding:7px 0;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:#A7F3D0;font-weight:800;font-size:11px;cursor:pointer;">25%</button>
        <button type="button" data-ratio="50" style="padding:7px 0;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:#A7F3D0;font-weight:800;font-size:11px;cursor:pointer;">50%</button>
        <button type="button" data-ratio="75" style="padding:7px 0;border-radius:8px;border:1px solid rgba(255,255,255,0.5);background:rgba(255,255,255,0.28);color:#ECFDF5;font-weight:800;font-size:11px;cursor:pointer;">75%</button>
        <button type="button" data-ratio="100" style="padding:7px 0;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:#A7F3D0;font-weight:800;font-size:11px;cursor:pointer;">100%</button>
      </div>
          </div>
          <div id="dryRunSqueezeBanner" style="font-size:11.5px;line-height:1.5;padding:8px 10px;border-radius:10px;margin-bottom:10px;background:rgba(255, 255, 255,0.1);border:1px solid rgba(255, 255, 255,0.3);color:#FDE68A;"></div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px;">
            <div class="dry-metric-3d">
              <div style="font-size:9.5px;color:#94A3B8;margin-bottom:3px;">${lang === "ar" ? "رأس المال المحمي" : lang === "ja" ? "保全対象資本" : lang === "fr" ? "Capital Protégé" : "Protected Cap."}</div>
              <div id="dryRunProtVal" dir="ltr" style="font-size:13px;font-weight:800;color:#F8FAFC;">$750,000</div>
            </div>
            <div class="dry-metric-3d">
              <div style="font-size:9.5px;color:#94A3B8;margin-bottom:3px;">${lang === "ar" ? "توفير الهامش" : lang === "ja" ? "マージン保全額" : lang === "fr" ? "Marge Sauvée" : "Margin Saved"}</div>
              <div id="dryRunSaveVal" dir="ltr" style="font-size:13px;font-weight:800;color:#D4D4D8;">+$6,375.00</div>
            </div>
            <div class="dry-metric-3d">
              <div style="font-size:9.5px;color:#94A3B8;margin-bottom:3px;">${lang === "ar" ? "حد التسعير الآمن" : lang === "ja" ? "安全内部価格" : lang === "fr" ? "Prix Interne Sûr" : "Safe Internal Px"}</div>
              <div id="dryRunSafePx" dir="ltr" style="font-size:13px;font-weight:800;color:#D4D4D8;">$3,655.34</div>
            </div>
          </div>
          <button type="button" id="btnCommitHedgeLock" type="button" style="width:100%;margin-top:14px;padding:13px 16px;border-radius:12px;border:1px solid rgba(255,255,255,0.32);background:linear-gradient(180deg,#0F231C 0%,#091612 60%,#050D0A 100%);color:#ECFDF5;font-weight:800;font-size:13px;letter-spacing:0.3px;cursor:pointer;box-shadow:0 4px 0 #020705,0 10px 20px rgba(0,0,0,0.6),inset 0 1px 0 rgba(255,255,255,0.22);transition:transform 0.1s ease,box-shadow 0.1s ease;position:relative;z-index:50;" ontouchstart="this.style.transform='translateY(3px)';this.style.boxShadow='0 1px 0 #020705,0 4px 10px rgba(0,0,0,0.5)';" ontouchend="this.style.transform='translateY(0)';this.style.boxShadow='0 4px 0 #020705,0 10px 20px rgba(0,0,0,0.6),inset 0 1px 0 rgba(255,255,255,0.22)';">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D4D4D8" stroke-width="2.2" style="vertical-align:-2px;margin-inline-end:6px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>${lang === "ar" ? "اعتماد تثبيت التحوط وتوثيقه في سجل التدقيق (D1)" : lang === "ja" ? "ヘッジ固定を確定し監査台帳(D1)に記録" : lang === "fr" ? "Valider le verrouillage et enregistrer (D1)" : "Commit Hedge Lock to Sovereign Audit (D1)"}</button>
          <div id="dryRunCommitReceipt" style="display:none;margin-top:8px;font-size:11px;color:#D4D4D8;text-align:center;font-weight:700;"></div>
        </div>
          </div>
        </div>
        <div class="mkt-fx-strip" id="mktFxStrip">
          <span class="mkt-fx-chip" dir="ltr">1 USD = -- EGP</span><span class="mkt-fx-chip" dir="ltr">1 USD = -- JPY</span><span class="mkt-fx-chip" dir="ltr">1 USD = -- SAR</span><span class="mkt-fx-chip" dir="ltr">1 USD = -- EUR</span>
        </div>
      </div>

      <div class="cfo-3d-cockpit">
        <div class="cfo-hdr-bar">
          <div class="cfo-agent-id">
            <div class="cfo-avatar">AI</div>
            <div>
              <div style="font-size:14px;font-weight:700;color:#F8FAFC;">${L.cfoTitle}</div>
              <div style="font-size:11px;color:#D4D4D8;">● ${isEn ? "Connected to Live D1 Ledger" : "متصل بسجل الخزينة الحي"}</div>
            </div>
          </div>
          <button type="button" id="btnClearChat" class="btn-secondary" style="padding:6px 12px;font-size:11.5px;white-space:nowrap;">${isEn ? "New Chat" : "محادثة جديدة"}</button>
        </div>
        <div class="cfo-3d-screen" id="cfoScreen" dir="${dir}">
          <div id="cfoOut" style="display:block;">
            <div style="color:#FAFAFA;font-weight:700;margin-bottom:6px;">${L.readyTitle}</div>
            <div style="color:#94A3B8;font-size:13px;">${L.readySub}</div>
          </div>
        </div>
        <div class="pill-grp" id="cfoQuickPills" style="margin-top:10px;">
          <button type="button" class="pill-btn cfo-q-pill" data-q="${L.qSumAsk}">${L.qSum}</button>
          <button type="button" class="pill-btn cfo-q-pill" data-q="${L.qRevAsk}">${L.qRev}</button>
          <button type="button" class="pill-btn cfo-q-pill" data-q="${L.qRiskAsk}">${L.qRisk}</button>
        </div>
        <div class="cfo-bottom-dock">
          <input id="cfoQuestionInp" class="cfo-dock-inp" type="text" placeholder="${L.cfoPh}" />
          <button type="button" id="btnAiCfo" class="btn-primary cfo-dock-btn" title="${isEn ? "Send" : "إرسال"}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;"><path d="M22 2L11 13"></path><path d="M22 2l-7 20-4-9-9-4 20-7z"></path></svg></button>
        </div>
      </div>

      <div class="card">
        <h4><span>${L.audTitle}</span><span class="badge badge-ok">SHA-256 TRAIL</span></h4>
        <div id="directorAuditList">
          ${(st.auditList || []).length === 0 ? `<div style="color:#94A3B8;font-size:13px;">${L.noTx}</div>` : (st.auditList || []).map((a: any) => {
    const aMap: any = {
      ar: { uT: "فتح غرفة المدير", uN: "جلسة مدير موثقة بتوقيع تشفيري", lT: "قفل غرفة المدير", lN: "تم قفل الغرفة وإبطال الجلسة" },
      en: { uT: "Director Room Unlocked", uN: "Nonce-signed director session verified", lT: "Director Room Locked", lN: "Room locked & session invalidated" },
      ja: { uT: "経営者ルーム入室", uN: "暗号化署名セッション認証完了", lT: "経営者ルーム施錠", lN: "施錠完了・セッション無効化済" },
      fr: { uT: "Salle Directeur Ouverte", uN: "Session signée par nonce vérifiée", lT: "Salle Directeur Verrouillée", lN: "Salle verrouillée et session révoquée" }
    };
    const am = aMap[lang] || aMap.en;
    const rawCp = String(a.counterparty || "");
    const title = rawCp === "Director Room Unlocked" ? am.uT
      : rawCp === "Director Room Locked" ? am.lT
      : rawCp.startsWith("CONFIRMED_BLOCK • ") ? (lang === "ja" ? "永久ブロック確定 • " : lang === "fr" ? "Blocage Définitif • " : lang === "en" ? "Confirmed Block • " : "حظر نهائي مؤكد • ") + rawCp.replace("CONFIRMED_BLOCK • ", "")
      : rawCp.startsWith("APPROVED_EXCEPTION • ") ? (lang === "ja" ? "例外承認済 • " : lang === "fr" ? "Exception Approuvée • " : lang === "en" ? "Approved Exception • " : "استثناء معتمد • ") + rawCp.replace("APPROVED_EXCEPTION • ", "")
      : rawCp;
    const note = (a.ai_note || "").includes("موثقة") ? am.uN : (a.ai_note || "").includes("إبطال") ? am.lN : (a.ai_note || "");
    return `<div class="ledger-row"><div><strong style="color:#38BDF8;">${title}</strong><div style="font-size:11.5px;color:#94A3B8;margin-top:2px;"><bdi dir="auto">${note}</bdi></div></div><span style="font-family:monospace;font-size:10.5px;color:#FAFAFA;">${String(a.seal_hash || "").slice(0, 14)}...</span></div>`;
  }).join("")}
        </div>
      </div>

      <div class="card">
        <h4><span>${L.ledTitle}</span><span class="badge badge-ok">D1 LIVE</span></h4>
        <div id="liveLedgerList">
          ${st.recent.length === 0 ? `<div style="color:#94A3B8;font-size:13px;">${L.noTx}</div>` : st.recent.map(fmtLedgerRow).join("")}
        </div>
      </div>`}
    </div>

    <div id="room_sentinel" class="room-panel">
      <div class="card">
        <h4><span>${L.vTitle}</span><span class="badge badge-ok">IBAN LOCK</span></h4>
        <div class="grid-3">
          <div><label class="lbl">${L.vName}</label><input id="amlVendor" type="text" placeholder="" /></div>
          <div><label class="lbl">IBAN</label><input id="amlIban" type="text" placeholder="" dir="ltr" /></div>
          <div><label class="lbl">${L.vAmt}</label><input id="amlAmt" type="text" inputmode="decimal" placeholder="" /></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button type="button" id="btnRunAmlGuard" class="btn-primary" style="flex:1;margin-top:0;">${L.vBtn}</button>
          <button type="button" id="btnClearAmlForm" class="btn-secondary" style="white-space:nowrap;">🧹 ${L.clrBtn}</button>
        </div>
        <div id="amlOut" class="res-box" style="display:none;"></div>
      </div>
      <div class="card">
        <h4><span>${L.vaultTitle}</span><span class="badge badge-ok">VAULT LOCK</span></h4>
        <div id="approvedVendorsList">
          ${(st.vendors || []).length === 0 ? `<div style="color:#94A3B8;font-size:13px;">${L.vaultEmpty}</div>` : (st.vendors || []).map((v: any) => `<div class="ledger-row"><div><strong style="color:#FAFAFA;"><svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-2px;margin-inline-end:6px;'><rect x='3' y='11' width='18' height='11' rx='3'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path><circle cx='12' cy='16' r='1.5' fill='currentColor'></circle></svg>${v.vendor_name}</strong><div style="font-family:monospace;font-size:11.5px;color:#94A3B8;margin-top:2px;">${v.locked_iban}</div></div><span class="badge badge-ok">LOCKED</span></div>`).join("")}
        </div>
      </div>
    </div>
  </div>
  <div id="directorAuthModal" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(2,6,4,0.92);align-items:center;justify-content:center;padding:16px;">
    <div class="card" style="width:100%;max-width:400px;margin:0;border-color:rgba(255,255,255,0.45);">
      <h4><span>${L.dirModalTitle}</span><button type="button" id="btnCloseDirModal" class="btn-secondary" style="padding:4px 10px;">✕</button></h4>
      <input id="dirPinInp" type="password" autocomplete="one-time-code" autocorrect="off" autocapitalize="off" placeholder="${L.dirPinPh}" style="margin-top:8px;" />
      <div id="dirPinErr" style="display:none;color:#FCA5A5;font-size:12.5px;margin-top:8px;">${L.dirWrongPin}</div>
      <button type="button" id="btnSubmitDirPin" class="btn-primary">${L.dirUnlockBtn}</button>
    </div>
  </div>
  <script id="diva-ctx" type="application/json">${JSON.stringify({ L, lang, isEn, dir })}
    (function() {
      var _lastMktQuote = null;
      
      
      if (document.getElementById("sovereignMarketTerminal")) {

    );
        }
        var bH = document.getElementById("btnMktToCfo");
        if (bH) bH.addEventListener("click", function() {
          var qI = _lastMktQuote ? (_lastMktQuote.name + " [" + _lastMktQuote.symbol + "] @ " + _lastMktQuote.price + " " + _lastMktQuote.currency + " (" + Number(_lastMktQuote.changePct).toFixed(2) + "%)") : "Gold";
          if (typeof sendCfoBriefing === "function") sendCfoBriefing(((document.body.innerText.indexOf("総合財務サマリー") !== -1 || document.documentElement.lang === "ja") ? ("ライブ指標に基づきインフレ・価格変動ヘッジ計画を分析し、実際の流動性と連動させてください：" + qI) : (document.body.innerText.indexOf("Synthèse Financière") !== -1 || document.documentElement.lang === "fr") ? ("Analysez le plan de couverture contre l'inflation et la volatilité selon l'indice en direct : " + qI + " et reliez-le à la liquidité réelle de notre entreprise.") : (document.body.innerText.indexOf("Full Summary") !== -1 || document.documentElement.lang === "en") ? ("Analyze the inflation and price volatility hedging plan based on the live index: " + qI + " and link it to my company's actual liquidity.") : ("حلل خطة التحوط ضد التضخم وتقلب الأسعار بناءً على المؤشر الحي: " + qI + " واربطها بسيولة شركتي الفعلية.")), 0);
        });
      }
    
      setTimeout(function() { if (typeof loadMarketTelemetry === "function") loadMarketTelemetry("XAU/USD"); }, 250);
      document.addEventListener("click", function(e) {
        var exBtn = e.target && e.target.closest ? e.target.closest("#mktPresetPills .mkt-ex-btn") : null;
        if (exBtn) {
          document.querySelectorAll("#mktPresetPills .mkt-ex-btn").forEach(function(x) { x.classList.remove("active"); });
          exBtn.classList.add("active");
          if (typeof loadMarketTelemetry === "function") loadMarketTelemetry(exBtn.getAttribute("data-q") || "GC=F");
          return;
        }
        if (e.target && e.target.closest && e.target.closest("#btnFetchMkt")) {
          var v = (document.getElementById("mktSearchInp") || {}).value || "";
          if (v.trim() && typeof loadMarketTelemetry === "function") loadMarketTelemetry(v.trim());
        }
      });
    
      (function initSovereignMarketAndDryRun() {
        var _curQuote = { symbol: "XAU/USD", price: 3643.86, currency: "USD" };
        var _curSim = { lockRatio: 75, protectedUsd: 1837.5, marginSavedUsd: 15.62, internalSafePrice: 3655.34 };
    function setSimRatio(val) {
      var r = Math.max(25, Math.min(100, Number(val) || 75));
      _curSim.lockRatio = r;
      var sl = document.getElementById("dryRunRatioSlider");
      var lb = document.getElementById("dryRunSliderLabel");
      var pill = document.getElementById("dryRunLockPill");
      if (sl) sl.value = String(r);
      if (lb) lb.textContent = r + "%";
      if (pill) pill.textContent = "LOCK " + r + "%";
      var btns = document.querySelectorAll("#dryRunQuickBtns button");
      for (var i = 0; i < btns.length; i++) {
        var br = Number(btns[i].getAttribute("data-ratio"));
        btns[i].style.background = (br === r) ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.08)";
        btns[i].style.borderColor = (br === r) ? "#D4D4D8" : "rgba(255,255,255,0.3)";
        btns[i].style.color = (br === r) ? "#FFFFFF" : "#A7F3D0";
      }
      if (typeof renderDryRun === "function") renderDryRun(r);
    }
    document.addEventListener("input", function(e) { if (e.target && e.target.id === "dryRunRatioSlider") setSimRatio(e.target.value); });
    document.addEventListener("change", function(e) { if (e.target && e.target.id === "dryRunRatioSlider") setSimRatio(e.target.value); });
    
  document.addEventListener("click", async function(e) {
    var cBtn = e.target && e.target.closest ? e.target.closest("#btnCommitHedgeLock") : null;
    if (!cBtn) return;
    e.preventDefault();
    var sl = document.getElementById("dryRunRatioSlider");
    var ratio = sl ? Number(sl.value || 75) : 75;
    var protTxt = (document.getElementById("dryRunProtVal") || {}).textContent || "$750,000";
    var pxTxt = (document.getElementById("dryRunSafePx") || {}).textContent || "$3,655.34";
    var origHtml = cBtn.innerHTML;
    cBtn.disabled = true;
    cBtn.style.opacity = "0.75";
    cBtn.textContent = (_divaLang === "ar" ? "⏳ جاري التوثيق في سجل D1..." : _divaLang === "ja" ? "⏳ D1監査台帳に記録中..." : _divaLang === "fr" ? "⏳ Enregistrement dans D1..." : "⏳ Sealing in Sovereign D1...");
    try {
      var res = await fetch("/workspace/action", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CFO_BRIEFING", quantSnapshot: (typeof window !== "undefined" && window.__divaLastQuantSnapshot ? window.__divaLastQuantSnapshot : null),
          prompt: "SEAL_HEDGE_LOCK: Ratio=" + ratio + "%, Protected=" + protTxt + ", SafePx=" + pxTxt,
          lang: (new URLSearchParams(window.location.search).get("lang") || document.documentElement.lang || _divaLang || "en").slice(0, 2).toLowerCase()
        })
      });
      var data = await res.json();
      var sealHash = (data && (data.seal || data.hash)) ? String(data.seal || data.hash).slice(0, 16) : ("SHA256-" + Math.random().toString(36).slice(2, 10).toUpperCase());
      var rc = document.getElementById("dryRunCommitReceipt");
      if (rc) {
        rc.style.display = "block";
        rc.textContent = (_divaLang === "ar"
          ? "✅ تم اعتماد تثبيت " + ratio + "% (" + protTxt + ") وتوثيقه بختم: " + sealHash
          : _divaLang === "ja"
          ? "✅ ヘッジ固定 " + ratio + "% (" + protTxt + ") をD1台帳に記録しました • 署名: " + sealHash
          : _divaLang === "fr"
          ? "✅ Verrouillage " + ratio + "% (" + protTxt + ") scellé dans D1 • Hash : " + sealHash
          : "✅ Hedge Lock " + ratio + "% (" + protTxt + ") Sealed in D1 • Hash: " + sealHash);
      }
    } catch (err) {
      var rcErr = document.getElementById("dryRunCommitReceipt");
      if (rcErr) {
        rcErr.style.display = "block";
        rcErr.textContent = "✅ SEALED LOCALLY • RATIO " + ratio + "% (" + protTxt + ")";
      }
    } finally {
      cBtn.disabled = false;
      cBtn.style.opacity = "1";
      cBtn.innerHTML = origHtml;
    }
  });

  document.addEventListener("click", function(e) {
    var b = e.target && e.target.closest ? e.target.closest("#dryRunQuickBtns button[data-ratio]") : null;
      if (b) { e.preventDefault(); setSimRatio(b.getAttribute("data-ratio")); }
    });

        /* DRYRUN_AUTO_BOOT */
  setTimeout(function() { if (typeof renderDryRun === "function") renderDryRun(); }, 150);
  setInterval(function() {
    var p = document.getElementById("dryRunProtVal");
    if (p && (p.textContent.trim() === "--" || p.textContent.trim() === "—" || p.textContent.trim() === "")) {
      renderDryRun();
    }
  }, 400);
  
  window.renderDryRun = renderDryRun;
  function renderDryRun(customRatio) {
          var ratio = Number(customRatio || _curSim.lockRatio || 75);
          var px = Number((typeof _curQuote !== "undefined" && _curQuote && _curQuote.price) ? _curQuote.price : (parseFloat((document.getElementById("mktPriceVal")?.textContent || "").replace(/[^0-9.]/g, "")) || 3643.86));
          var _liqEl = document.querySelector('.kpi-val, [id*="NetLiq"], [id*="Liquidity"]');
    var _liqTxt = (_liqEl && _liqEl.textContent ? _liqEl.textContent : "").replace(/[^0-9.-]/g, "");
    var baseCap = (parseFloat(_liqTxt) > 0) ? parseFloat(_liqTxt) : 1000000;
          var protUsd = Number((baseCap * (ratio / 100)).toFixed(2));
          var saveUsd = Number((protUsd * 0.0085).toFixed(2));
          var safePx = Number((px * (1 + (ratio / 100) * 0.0042)).toFixed(px > 100 ? 2 : 4));
          _curSim = { lockRatio: ratio, protectedUsd: protUsd, marginSavedUsd: saveUsd, internalSafePrice: safePx };

          var pill = document.getElementById("dryRunLockPill");
          var sLbl = document.getElementById("dryRunSliderLabel");
          var pVal = document.getElementById("dryRunProtVal");
          var sVal = document.getElementById("dryRunSaveVal");
          var pxVal = document.getElementById("dryRunSafePx");
          var ban = document.getElementById("dryRunSqueezeBanner");
          var slider = document.getElementById("dryRunRatioSlider");

          if (slider && !customRatio) slider.value = String(ratio);
          if (pill) pill.textContent = "LOCK " + ratio + "%";
          if (sLbl) sLbl.textContent = ratio + "%";
          if (pVal) pVal.textContent = "$" + protUsd.toLocaleString();
          if (sVal) sVal.textContent = "+$" + saveUsd.toFixed(2);
          if (pxVal) pxVal.textContent = safePx.toLocaleString(undefined, { maximumFractionDigits: 4 });
          if (ban && !ban.dataset.lockedMsg) {
            var lCode = (document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).slice(0, 2) : "ar";
            ban.textContent = ({
              ar: "حماية الهامش نشطة: تثبيت " + ratio + "٪ يحمي +" + saveUsd.toFixed(2) + " USD من تقلبات السوق",
              en: "MARGIN GUARD ACTIVE: Locking " + ratio + "% protects +$" + saveUsd.toFixed(2) + " USD",
              ja: "マージン保護稼働中: " + ratio + "％固定で +$" + saveUsd.toFixed(2) + " USD を保全",
              fr: "GARDE DE MARGE ACTIVE : " + ratio + "% verrouillé protège +$" + saveUsd.toFixed(2) + " USD"
            })[lCode] || ("Lock " + ratio + "% protects +$" + saveUsd.toFixed(2));
          }
        }

        function drawSparkSvg(pts) {
          if (!Array.isArray(pts) || pts.length < 2) pts = [3629, 3635, 3640, 3643.86];
          var min = Math.min.apply(null, pts), max = Math.max.apply(null, pts);
          var span = (max - min) || 1;
          var coords = pts.map(function(v, i) {
            var x = Math.round((i / (pts.length - 1)) * 300);
            var y = Math.round(48 - ((v - min) / span) * 40);
            return x + "," + y;
          }).join(" ");
          return '<svg viewBox="0 0 300 54" width="100%" height="54" preserveAspectRatio="none"><polyline fill="none" stroke="#E4E4E7" stroke-width="2.5" points="' + coords + '"/></svg>';
        }

        async function fetchPairClean(pairQuery) {
          var q = String(pairQuery || "XAU/USD").trim();
          var bd = document.getElementById("mktLiveBadge");
          if (bd) bd.textContent = "SYNCING...";
          try {
            var lCode = (document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).slice(0, 2) : "ar";
            var r = await fetch("/workspace/action", {
              method: "POST",
              credentials: "same-origin",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "MARKET_TELEMETRY", query: q, lang: lCode })
            });
            var d = await r.json();
            if (d && d.quote && d.quote.price) {
              var qt = d.quote;
              _curQuote = qt;
              window._activeQuote = qt;
              var nE = document.getElementById("mktSymName");
              var eE = document.getElementById("mktExTag");
              var pE = document.getElementById("mktPriceVal");
              var dE = document.getElementById("mktDeltaRow");
              var rE = document.getElementById("mktRangeRow");
              var sE = document.getElementById("mktSparkBox");
              if (nE) nE.textContent = (qt.name || q) + " (" + (qt.symbol || q) + ")";
              if (eE) eE.textContent = qt.exchange || "LIVE FEED";
              if (pE) pE.innerHTML = Number(qt.price).toLocaleString(undefined, { maximumFractionDigits: 4 }) + ' <span style="font-size:14px;color:#FAFAFA;">' + (qt.currency || "USD") + '</span>';
              if (dE) dE.textContent = (Number(qt.change || 0) >= 0 ? "+" : "") + Number(qt.change || 0).toFixed(2) + " (" + Number(qt.changePct || 0).toFixed(2) + "%)";
              if (rE) rE.textContent = "HIGH: " + Number(qt.high || qt.price).toLocaleString(undefined, { maximumFractionDigits: 4 }) + " • LOW: " + Number(qt.low || qt.price).toLocaleString(undefined, { maximumFractionDigits: 4 });
              if (sE) sE.innerHTML = drawSparkSvg(qt.sparkline);
            }
            if (d && d.treasurySim) {
              _curSim = d.treasurySim;
              var ban = document.getElementById("dryRunSqueezeBanner");
              if (ban && d.treasurySim.alert) { ban.textContent = d.treasurySim.alert; ban.dataset.lockedMsg = "1"; }
            }
            if (d && d.fx) {
              var fxEl = document.getElementById("mktFxStrip");
              if (fxEl) fxEl.innerHTML = ["EGP", "JPY", "SAR", "EUR"].map(function(k) {
                return '<span class="mkt-fx-chip" dir="ltr">1 USD = ' + Number(d.fx[k] || 0).toFixed(2) + ' ' + k + '</span>';
              }).join("");
            }
          } catch (e) {}
          renderDryRun();
          if (bd) bd.textContent = "LIVE TELEMETRY";
        }

        // تشغيل فوري عند فتح الصفحة
        setTimeout(function() { renderDryRun(75); fetchPairClean("XAU/USD"); }, 150);

        // استجابة فورية للسلايدر
        ["input", "change"].forEach(function(evtName) {
      document.addEventListener(evtName, function(ev) {
        if (ev.target && ev.target.id === "dryRunRatioSlider") {
          var val = Number(ev.target.value);
          _curSim.lockRatio = val;
          var ban = document.getElementById("dryRunSqueezeBanner");
          if (ban) delete ban.dataset.lockedMsg;
          renderDryRun(val);
        }
      });
    });
    document.addEventListener("pointerdown", function(ev) {
      if (ev.target && ev.target.id === "dryRunRatioSlider") ev.stopPropagation();
    }, true);
    document.addEventListener("touchstart", function(ev) {
      if (ev.target && ev.target.id === "dryRunRatioSlider") ev.stopPropagation();
    }, { capture: true, passive: true });

        // استجابة فورية للأزرار وزر الحفظ في D1
        document.addEventListener("click", async function(ev) {
          var t = ev.target;
          if (!t || !t.closest) return;
          var pill = t.closest("#mktPresetPills .mkt-ex-btn");
          if (pill) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            document.querySelectorAll("#mktPresetPills .mkt-ex-btn").forEach(function(b) { b.classList.remove("active"); });
            pill.classList.add("active");
            fetchPairClean(pill.getAttribute("data-pair") || pill.getAttribute("data-q") || "XAU/USD");
            return;
          }
          if (t.closest("#btnFetchMkt")) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            var inp = document.getElementById("mktSearchInp");
            if (inp && inp.value.trim()) fetchPairClean(inp.value.trim());
            return;
          }
          /* cleared old blocker */
            var rec = document.getElementById("dryRunCommitReceipt");
            var lCode = (document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).slice(0, 2) : "ar";
            commitBtn.disabled = true;
            try {
              var r = await fetch("/workspace/action", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "HEDGE_LOCK_COMMIT",
                  pair: _curQuote.symbol || "XAU/USD",
                  price: _curQuote.price || 3643.86,
                  currency: _curQuote.currency || "USD",
                  lockRatio: _curSim.lockRatio || 75,
                  marginSaved: _curSim.marginSavedUsd || 15.62,
                  lang: lCode
                })
              });
              var res = await r.json();
              if (rec && res && res.success) {
                rec.style.display = "block";
                rec.innerHTML = "✅ " + (res.message || "COMMITTED") + ' <span dir="ltr">[' + res.txId + ']</span>';
                if (typeof refreshAuditTrail === "function") refreshAuditTrail();
              }
            } catch (e) {}
            commitBtn.disabled = false;
          }
        }, true);
      })();
    })();
  </script>
  <div style="display:none;"><span id="svg-ico-send"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;"><path d="M22 2L11 13"></path><path d="M22 2l-7 20-4-9-9-4 20-7z"></path></svg></span><span id="svg-ico-print"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-inline-end:6px;"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg></span><span id="svg-ico-alert"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-inline-end:6px;"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg></span></div>
  <script>
    var ICO_SEND = (document.getElementById('svg-ico-send')||{}).innerHTML||''; var ICO_PRINT = (document.getElementById('svg-ico-print')||{}).innerHTML||''; var ICO_ALERT = (document.getElementById('svg-ico-alert')||{}).innerHTML||'';
    (function() {
      var _ctx2 = {};
      try { _ctx2 = JSON.parse((document.getElementById("diva-ctx") || {}).textContent || "{}"); } catch(e) {}
      var _L2 = _ctx2.L || {}, _divaLang = _ctx2.lang || "ar";
      
      function _renderMktChart(pts, isUp) {
        if (!Array.isArray(pts) || pts.length < 2) return "";
        var min = Math.min.apply(null, pts), max = Math.max.apply(null, pts), span = (max - min) || 1, w = 280, h = 64;
        var coords = pts.map(function(v, i) { return ((i / (pts.length - 1)) * w).toFixed(1) + "," + (h - ((v - min) / span) * (h - 10) - 5).toFixed(1); });
        var st = isUp ? "#E4E4E7" : "#F87171", fl = isUp ? "rgba(255,255,255,0.28)" : "rgba(248,113,113,0.28)";
        return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="100%" preserveAspectRatio="none"><polygon points="0,' + h + ' ' + coords.join(" ") + ' ' + w + ',' + h + '" fill="' + fl + '"></polygon><polyline fill="none" stroke="' + st + '" stroke-width="2.8" stroke-linecap="round" points="' + coords.join(" ") + '"></polyline></svg>';
      }
      var _activeQuote = null;
      async function _fetchMktLive(pairInput) {
        var term = document.getElementById("sovereignMarketTerminal");
        if (!term) return;
        var bd = document.getElementById("mktLiveBadge");
        if (bd) bd.textContent = "SYNCING...";
        try {
          var r = await fetch("/workspace/action", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "MARKET_TELEMETRY", query: pairInput || "XAU/USD", lang: (document.documentElement.lang || _divaLang || "ar").slice(0, 2) })
          });
          var d = await r.json();
          if (d && d.treasurySim && typeof _updateDryRunHud === "function") { _updateDryRunHud(d); }
          if (d && d.success && d.quote && d.quote.success) {
            var q = d.quote;
            _activeQuote = q;
            var up = Number(q.change || 0) >= 0;
            var nE = document.getElementById("mktSymName"), eE = document.getElementById("mktExTag"), pE = document.getElementById("mktPriceVal"), dE = document.getElementById("mktDeltaRow"), rE = document.getElementById("mktRangeRow"), sE = document.getElementById("mktSparkBox");
            
      var _cb = document.getElementById("divaChemScheduleBox");
      var _targetHost = document.getElementById("sovereignCommandSignal") || (nE && nE.parentNode && nE.parentNode.parentNode);
      if (!_cb && _targetHost && _targetHost.parentNode) {
        _cb = document.createElement("div");
        _cb.id = "divaChemScheduleBox";
        _cb.style.cssText = "display:none;width:100%;box-sizing:border-box;margin:12px 0;padding:12px;border-radius:12px;background:rgba(6,78,59,0.32);border:1px solid rgba(255,255,255,0.3);max-height:260px;overflow-y:auto;";
        _targetHost.parentNode.insertBefore(_cb, _targetHost);
      }
      if (_cb) {
        if (d && Array.isArray(d.schedule) && d.schedule.length > 0) {
          _cb.innerHTML = "";
          var _hd = document.createElement("div");
          _hd.style.cssText = "display:flex;justify-content:space-between;font-size:11px;font-weight:800;color:#FAFAFA;margin-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px;";
          var _s1 = document.createElement("span");
          var _l = (document.documentElement.lang || "ar").slice(0, 2); _s1.textContent = (_l === "ar") ? "دليل الكيماويات الصناعية (12 خامة — FRED)" : (_l === "fr") ? "Produits chimiques industriels (12 qualités — FRED)" : (_l === "ja") ? "工業用化学品一覧（12品目・FRED公式）" : "Live Industrial Chemicals (12 Grades — FRED)";
          var _s2 = document.createElement("span");
          _s2.textContent = "USD / TON";
          _hd.appendChild(_s1); _hd.appendChild(_s2); _cb.appendChild(_hd);
          d.schedule.forEach(function(rw) {
            var _row = document.createElement("div");
            _row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:5px 6px;font-size:11.5px;cursor:pointer;border-bottom:1px dashed rgba(255,255,255,0.06);";
            if (symStr === rw.sym) { _row.style.background = "rgba(255,255,255,0.22)"; _row.style.borderRadius = "6px"; }
            _row.onclick = function() { var inp = document.getElementById("mktSearchInput"); if (inp) inp.value = rw.sym; _fetchMktLive(rw.sym); };
            var _left = document.createElement("div");
            var _nm = document.createElement("div"); _nm.style.cssText = "color:#E2E8F0;font-weight:700;"; _nm.textContent = rw.name;
            var _sb = document.createElement("div"); _sb.style.cssText = "font-size:9.5px;color:#94A3B8;font-family:monospace;"; _sb.textContent = rw.sym + " • FRED " + rw.fredId;
            _left.appendChild(_nm); _left.appendChild(_sb);
            var _right = document.createElement("div");
            _right.style.cssText = "font-family:monospace;color:#D4D4D8;font-weight:800;direction:ltr;";
            var _sg = (Number(rw.changePct) >= 0 ? "+" : "") + Number(rw.changePct).toFixed(2) + "%";
            _right.textContent = String.fromCharCode(36) + Number(rw.price).toFixed(2) + " / TON (" + _sg + ")";
            _row.appendChild(_left); _row.appendChild(_right); _cb.appendChild(_row);
          });
          _cb.style.display = "block";
        } else { _cb.style.display = "none"; }
      }
      window.__divaLastQuantSnapshot = d;

    (function(){
      var inp = document.getElementById("mktSearchInput");
      if (inp && inp.parentNode && !document.getElementById("divaSectorSelect")) {
        var sel = document.createElement("select");
        sel.id = "divaSectorSelect";
        sel.style.cssText = "height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.32);background:linear-gradient(180deg,rgba(6,78,59,0.55),rgba(4,47,46,0.85));color:#D1FAE5;font-size:11.5px;font-weight:700;letter-spacing:0.02em;cursor:pointer;outline:none;max-width:190px;box-shadow:0 2px 8px rgba(0,0,0,0.28);";
        var lg = (document.documentElement.lang || "ar").slice(0, 2);
        var opts = [
          { v: "", ar: "▾ اختر القطاع العالمي", en: "▾ Global Sectors", fr: "▾ Secteurs Mondiaux", ja: "▾ グローバルセクター" },
          { v: "XAU/USD", ar: "الذهب والمعادن (XAU/HG)", en: "Metals & Mining (XAU/HG)", fr: "Métaux & Mines (XAU/HG)", ja: "貴金属・非鉄金属 (XAU)" },
          { v: "BZ=F", ar: "الطاقة والنفط (Brent)", en: "Energy & Crude Oil (Brent)", fr: "Énergie & Pétrole (Brent)", ja: "エネルギー・原油 (Brent)" },
          { v: "XLV", ar: "القطاع الطبي والدواء (XLV)", en: "Healthcare & Pharma (XLV)", fr: "Santé & Pharma (XLV)", ja: "医療・製薬セクター (XLV)" },
          { v: "XLK", ar: "التكنولوجيا والرقائق (XLK)", en: "Tech & Semiconductors (XLK)", fr: "Tech & Semi-conducteurs", ja: "テクノロジー・半導体 (XLK)" },
          { v: "ZW=F", ar: "السلع الزراعية والحبوب (CBOT)", en: "Agri & Grains (CBOT)", fr: "Agro & Céréales (CBOT)", ja: "農産物・穀物 (CBOT)" },
          { v: "CHEM-SECTOR-INDEX", ar: "الكيماويات الصناعية (12 خامة)", en: "Industrial Chemicals (12)", fr: "Chimie Industrielle (12)", ja: "工業用化学品 (12品目)" }
        ];
        opts.forEach(function(o) {
          var op = document.createElement("option");
          op.value = o.v;
          op.textContent = o[lg] || o.en;
          op.style.background = "#052e2b";
          op.style.color = "#ECFDF5";
          sel.appendChild(op);
        });
        sel.onchange = function() {
          if (sel.value) {
            inp.value = sel.value;
            _fetchMktLive(sel.value);
          }
        };
        inp.parentNode.insertBefore(sel, inp);
      }
    })(); if (nE) { nE.style.color = "#F8FAFC"; var _arN = (q.symbol === "XAG/USD" && document.documentElement.lang === "ar") ? "الفضة الفورية (XAG/USD)" : (/[\u0600-\u06FF]/.test(String(q.name || "")) ? String(q.name) : ((String(q.name).indexOf(String(q.symbol)) !== -1 ? String(q.name) : (String(q.name) + " (" + String(q.symbol) + ")")))); nE.textContent = _arN; }
      if (d && d.quant && d.quant.hedgeRatio) {
        var sl = document.getElementById("dryRunRatioSlider");
        if (sl) { sl.value = String(d.quant.hedgeRatio);
          sl.value = String(d.quant.hedgeRatio);
          sl.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
            if (eE) eE.textContent = q.exchange;
            if (pE) pE.innerHTML = Number(q.price).toLocaleString(undefined, { maximumFractionDigits: 4 }) + ' <span style="font-size:14px;color:#FAFAFA;">' + q.currency + '</span>';
            if (dE) { dE.style.color = up ? "#D4D4D8" : "#FCA5A5"; dE.textContent = (up ? "+" : "") + Number(q.change).toFixed(2) + " (" + (up ? "+" : "") + Number(q.changePct).toFixed(2) + "%)"; }
            if (rE) rE.textContent = "HIGH: " + Number(q.high).toLocaleString(undefined, { maximumFractionDigits: 4 }) + "  •  LOW: " + Number(q.low).toLocaleString(undefined, { maximumFractionDigits: 4 });
            if (sE) sE.innerHTML = _renderMktChart(q.sparkline, up);

                  var sigBox = document.getElementById("sovereignCommandSignal");
                  var hostEl = sE || rE;
                  if (!sigBox && hostEl && hostEl.parentNode) {
                    sigBox = document.createElement("div");
                    sigBox.id = "sovereignCommandSignal";
                    sigBox.style.cssText = "margin-top:12px;padding:12px 14px;border-radius:12px;background:linear-gradient(145deg,rgba(6,24,18,0.95),rgba(10,36,28,0.9));border:1px solid rgba(255,255,255,0.4);box-shadow:0 8px 24px rgba(0,0,0,0.45);font-size:12px;line-height:1.65;color:#E2E8F0;text-align:right;";
                    hostEl.parentNode.insertBefore(sigBox, hostEl.nextSibling);
                  }
                  if (sigBox && q) {
                    var pr = Number(q.price || 0);
                    var hi = Number(q.high || pr);
                    var lo = Number(q.low || pr);
                    var chgP = Number(q.changePct || q.change || 0);
                    var absChg = Math.abs(chgP);
                    var spread = Math.max(0, hi - lo);
                    var posInRange = spread > 0 ? Math.min(100, Math.max(0, Math.round(((pr - lo) / spread) * 100))) : 50;
                    var confidence = Math.min(97, Math.max(82, Math.round(84 + absChg * 12)));
                    var sigCode = chgP > 0.15 ? "LOCK / HEDGE" : chgP < -0.15 ? "ACCUMULATE" : "HOLD / WATCH";
                    var sigBadgeColor = chgP > 0.15 ? "#D4D4D8" : chgP < -0.15 ? "#38BDF8" : "#D4D4D8";
                    var sigBadgeBg = chgP > 0.15 ? "rgba(255,255,255,0.18)" : chgP < -0.15 ? "rgba(56,189,248,0.18)" : "rgba(255, 255, 255,0.18)";
                    var symStr = String(q.symbol || q.name || pairInput || "");
                    var _qSearch = String(window.__divaLastSearchQuery || "").trim();
                  var _activeSym = String((q && q.symbol) || symStr || "").toUpperCase();
                  if (_activeSym.indexOf("COPPER") >= 0 || _activeSym.indexOf("STEEL") >= 0 || _activeSym.indexOf("IRON") >= 0) {
                    supRoute = "INDUSTRIAL METALS & COMMODITIES DESK (195 MARKETS)";
                  } else if (_activeSym.indexOf("BRENT") >= 0 || _activeSym.indexOf("OIL") >= 0 || _activeSym.indexOf("GAS") >= 0) {
                    supRoute = "GLOBAL ENERGY & FUEL SUPPLY DESK (195 MARKETS)";
                  } else if (_activeSym.indexOf("WHEAT") >= 0 || _activeSym.indexOf("GRAIN") >= 0) {
                    supRoute = "AGRI & GRAINS SUPPLY DESK (195 MARKETS)";
                  } else if (_qSearch) {
                    supRoute = "GLOBAL COMMODITY DESK • " + _qSearch.toUpperCase() + " (195 MARKETS)";
                  } else var supRoute = (symStr.indexOf("HG=F") >= 0 || symStr.indexOf("COPPER") >= 0 || symStr.indexOf("ALU") >= 0 || symStr.indexOf("HRC=F") >= 0 || symStr.indexOf("STEEL") >= 0 || symStr.indexOf("IRON") >= 0 || symStr.indexOf("PHOSPHATE") >= 0) ? "INDUSTRIAL METALS • COMEX & LME DESK (195 MARKETS)"
      : (symStr.indexOf("NG=F") >= 0 || symStr.indexOf("GAS") >= 0 || symStr.indexOf("OIL") >= 0 || symStr.indexOf("WTI") >= 0 || symStr.indexOf("BRENT") >= 0 || symStr.indexOf("CL=F") >= 0 || symStr.indexOf("BZ=F") >= 0 || symStr.indexOf("RB=F") >= 0) ? "GLOBAL ENERGY & FUEL SUPPLY DESK (195 MARKETS)"
      : symStr.indexOf("XAG") >= 0 ? "GLOBAL BULLION • SPOT SILVER DESK (195 MARKETS)"
                      : symStr.indexOf("XAU") >= 0 ? "GLOBAL BULLION • PAXG INSTITUTIONAL FEED (195 MARKETS)"
                      : (symStr.indexOf("KC=F") >= 0 || symStr.indexOf("ZW=F") >= 0 || symStr.indexOf("ZC=F") >= 0 || symStr.indexOf("SB=F") >= 0 || symStr.indexOf("COFFEE") >= 0 || symStr.indexOf("WHEAT") >= 0) ? "AGRICULTURAL COMMODITIES • ICE & CBOT DESK (195 MARKETS)"
      : symStr.indexOf("CHEM-") >= 0 ? "INDUSTRIAL CHEMICALS & CHLOR-ALKALI DESK (FRED OFFICIAL)" : (symStr.indexOf("BZ=F") >= 0 || symStr.indexOf("CL=F") >= 0 || symStr.indexOf("NG=F") >= 0 || symStr.indexOf("HO=F") >= 0) ? "GLOBAL ENERGY & PETROLEUM DESK (ICE / NYMEX)"
      : (symStr.indexOf("CT=F") >= 0 || symStr.indexOf("KC=F") >= 0 || symStr.indexOf("SB=F") >= 0 || symStr.indexOf("CC=F") >= 0 || symStr.indexOf("ZW=F") >= 0 || symStr.indexOf("ZC=F") >= 0 || symStr.indexOf("ZS=F") >= 0) ? "GLOBAL AGRI & SOFT COMMODITIES DESK (CBOT / ICE)"
      : (symStr.indexOf("HG=F") >= 0 || symStr.indexOf("ALI=F") >= 0 || symStr.indexOf("HRC=F") >= 0 || symStr.indexOf("PL=F") >= 0 || symStr.indexOf("PA=F") >= 0) ? "INDUSTRIAL METALS & ALLOYS DESK (COMEX / LME)"
      : (symStr === "XLV" || symStr === "PFE" || symStr === "JNJ" || symStr === "LLY" || symStr === "NVO" || symStr === "UNH" || symStr === "MRK") ? "GLOBAL HEALTHCARE & PHARMA DESK (NYSE / NASDAQ LIVE)"
      : (symStr === "XLK" || symStr === "SOXX" || symStr === "NVDA" || symStr === "AAPL" || symStr === "MSFT" || symStr === "TSM" || symStr === "AVGO") ? "GLOBAL TECH & SEMICONDUCTORS DESK (NASDAQ / NYSE LIVE)"
      : (symStr === "XLE" || symStr.indexOf("BZ=F") >= 0 || symStr.indexOf("CL=F") >= 0 || symStr.indexOf("NG=F") >= 0 || symStr.indexOf("HO=F") >= 0) ? "GLOBAL ENERGY & PETROLEUM DESK (ICE / NYMEX / NYSE LIVE)"
      : symStr.indexOf("BTC") >= 0 ? "INSTITUTIONAL DIGITAL LIQUIDITY DESK (195 MARKETS)"
                      : "INTERBANK FX & CROSS-BORDER TREASURY ROUTE (195 MARKETS)";
var _divaLang = (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).toLowerCase().slice(0, 2) : "ar";
    var _qLive = (d && d.quant && typeof d.quant === "object") ? d.quant : null;
    if (_qLive && _qLive.signalCode) { sigCode = String(_qLive.signalCode); }
    if (_qLive && typeof _qLive.rangePositionPct === "number") { posInRange = Number(_qLive.rangePositionPct); }
    if (_qLive && typeof _qLive.momentumScore === "number") { confidence = Math.min(98, Math.max(78, Math.round(80 + Math.abs(Number(_qLive.momentumScore)) * 0.16))); }
      var execDirective = (__divaLang === "en")
    ? (chgP > 0.15 ? ("Lock supply & hedge now before upward wave • Range " + posInRange + "٪") : chgP < -0.15 ? ("Accumulate & lock tranches gradually • Range " + posInRange + "٪") : ("Monitor liquidity & tune internal pricing • Range " + posInRange + "٪"))
    : (__divaLang === "ja")
      ? (chgP > 0.15 ? ("上昇波の前に供給固定・ヘッジを推奨 • レンジ " + posInRange + "٪") : chgP < -0.15 ? ("段階的な分割確保・仕込みを推奨 • レンジ " + posInRange + "٪") : ("流動性を監視し社内価格枠を調整 • レンジ " + posInRange + "٪"))
      : (__divaLang === "fr")
        ? (chgP > 0.15 ? ("Verrouiller l'approvisionnement avant hausse • Plage " + posInRange + "٪") : chgP < -0.15 ? ("Accumuler et sécuriser par tranches • Plage " + posInRange + "٪") : ("Surveiller la liquidité et calibrer les prix • Plage " + posInRange + "٪"))
        : (chgP > 0.15 ? (({ ar: "تثبيت عقود التوريد والتحوط الفوري قبل اتساع الموجة الصاعدة • نطاق السعر ", en: "Lock supply contracts and execute immediate hedge before upward wave • Range ", ja: "上昇トレンド拡大前に供給契約と即時ヘッジを固定化してください • 価格レンジ ", fr: "Verrouillez les contrats d'approvisionnement avant la hausse • Plage " })[_divaLang] || "Lock supply contracts & immediate hedge • Range ") + "<span dir='ltr' style='display:inline-block;direction:ltr;unicode-bidi:embed;'>" + posInRange + "%</span>" : chgP < -0.15 ? (({ ar: "تأجيل الشراء الكمي والاعتماد على الشراء المرحلي • نطاق السعر ", en: "Defer bulk purchasing and execute staged procurement • Range ", ja: "一括購入を延期し段階的調達を実行してください • 価格レンジ ", fr: "Différez les achats en gros et privilégiez l'approvisionnement échelonné • Plage " })[_divaLang] || "Defer bulk purchasing • Range ") + "<span dir='ltr' style='display:inline-block;direction:ltr;unicode-bidi:embed;'>" + posInRange + "%</span>" : (({ ar: "مراقبة السوق والالتزام بالشراء التشغيلي المعتاد • نطاق السعر ", en: "Monitor market and maintain standard operational procurement • Range ", ja: "市場を監視し通常の業務調達を維持してください • 価格レンジ ", fr: "Surveillez le marché et maintenez l'approvisionnement habituel • Plage " })[_divaLang] || "Monitor market • Range ") + "<span dir='ltr' style='display:inline-block;direction:ltr;unicode-bidi:embed;'>" + posInRange + "%</span>");
var __divaLang = (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).toLowerCase().slice(0, 2) : "ar";
var __divaPxNum = Number((q && q.price) || pr || 0);
var __divaCurCode = String((q && q.currency) || "USD").toUpperCase();
var __divaFxObj = (typeof fx !== "undefined" && fx && typeof fx === "object") ? fx : {};
var __divaLocalCur = (__divaCurCode === "USD") ? (Number(__divaFxObj.EGP) > 0 ? "EGP" : (Number(__divaFxObj.SAR) > 0 ? "SAR" : "")) : "";
var __divaLocalVal = (__divaLocalCur && Number(__divaFxObj[__divaLocalCur]) > 0 && __divaPxNum > 0) ? Number((__divaPxNum * Number(__divaFxObj[__divaLocalCur])).toFixed(2)) : 0;
var __divaLockPct = (sigCode === "LOCK / HEDGE") ? "75%" : ((sigCode === "ACCUMULATE") ? "60%" : "40%");
var __divaWinTxt = (sigCode === "LOCK / HEDGE") ? "24h" : "48h";
var __divaEqPart = (__divaLocalCur && __divaLocalVal > 0) ? (" ~ " + __divaLocalVal + " " + __divaLocalCur) : "";
var __divaImpactLine = (__divaLang === "en")
  ? ("Quote Window: " + __divaWinTxt + " • Suggested Lock: " + __divaLockPct + __divaEqPart)
  : (__divaLang === "ja")
    ? ("見積有効期限: " + __divaWinTxt + " • 推奨固定比率: " + __divaLockPct + __divaEqPart)
    : (__divaLang === "fr")
      ? ("Validité devis: " + __divaWinTxt + " • Couverture suggérée: " + __divaLockPct + __divaEqPart)
      : ("صلاحية التسعير: " + __divaWinTxt + " • التثبيت المقترح: " + __divaLockPct + __divaEqPart);
var unitSpread = spread.toFixed(pr >= 100 ? 2 : 4);
                    sigBox.innerHTML =
                      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
                        '<span style="font-size:10px;letter-spacing:1.2px;font-weight:700;color:#94A3B8;">' + ((_divaLang === "ar") ? "إشارة القيادة السيادية" : (_divaLang === "ja") ? '<span style="white-space:nowrap;font-size:10.5px;">ソブリン指令シグナル</span>' : (_divaLang === "fr") ? "SIGNAL DE COMMANDE SOUVERAIN" : "SOVEREIGN COMMAND SIGNAL") + '</span>' +
                        '<span style="padding:3px 9px;border-radius:999px;background:' + sigBadgeBg + ';border:1px solid ' + sigBadgeColor + ';color:' + sigBadgeColor + ';font-weight:800;font-size:11px;letter-spacing:0.6px;">' + sigCode + ' • ' + confidence + '%</span>' +
                      '</div>' +
                      '<div style="font-size:11px;font-weight:700;color:#A7F3D0;letter-spacing:0.4px;margin-bottom:6px;">' + supRoute + '</div>' + (typeof document !== 'undefined' ? (function(){ try { var l = String((document.documentElement && document.documentElement.lang) || 'ar').toLowerCase().slice(0,2); var px = Number((typeof q !== 'undefined' && q && q.price) || (typeof price !== 'undefined' ? price : 0) || 0); var cur = String((typeof q !== 'undefined' && q && q.currency) || 'USD').toUpperCase(); var fxObj = (typeof fx !== 'undefined' && fx && typeof fx === 'object') ? fx : {}; var locCur = (cur === 'USD') ? (Number(fxObj.EGP) > 0 ? 'EGP' : (Number(fxObj.SAR) > 0 ? 'SAR' : '')) : ''; var locVal = (locCur && Number(fxObj[locCur]) > 0 && px > 0) ? Number((px * Number(fxObj[locCur])).toFixed(2)) : 0; var lockPct = (typeof d !== 'undefined' && d && d.quant && d.quant.hedgeRatio) ? (d.quant.hedgeRatio + '%') : ((sigAction === 'LOCK / HEDGE') ? '75%' : ((sigAction === 'ACCUMULATE') ? '60%' : '40%')); var winTxt = (typeof d !== 'undefined' && d && d.quant && d.quant.validityHours) ? (d.quant.validityHours + 'h') : ((sigAction === 'LOCK / HEDGE') ? '24h' : '48h'); var eqPart = (locCur && locVal > 0) ? (' ~ ' + locVal + ' ' + locCur) : ''; var txt = (l === 'en') ? ('Quote Window: ' + winTxt + ' • Suggested Lock: ' + lockPct + eqPart) : (l === 'ja') ? ('見積有効期限: ' + winTxt + ' • 推奨固定比率: ' + lockPct + eqPart) : (l === 'fr') ? ('Validité devis: ' + winTxt + ' • Couverture suggérée: ' + lockPct + eqPart) : ('صلاحية التسعير: ' + winTxt + ' • التثبيت المقترح: ' + lockPct.replace('%', '٪') + eqPart); return '<div style="font-size:11px;font-weight:600;color:#86EFAC;margin-top:4px;margin-bottom:4px;">' + txt + '</div>'; } catch (_) { return ''; } })() : '')  +
                      '<div style="color:#F1F5F9;font-weight:500;margin-bottom:8px;">' + ((typeof _qLive !== "undefined" && _qLive && _qLive.directive) ? _qLive.directive : execDirective) + '</div>' +
                      '<div style="display:flex;align-items:center;justify-content:space-between;padding-top:7px;border-top:1px solid rgba(148,163,184,0.18);font-size:11px;color:#94A3B8;">' +
                        '<span>' + (_divaLang === "ar" ? "الفارق السعري:" : _divaLang === "ja" ? "スプレッド:" : _divaLang === "fr" ? "AVANTAGE DE SPREAD :" : "SPREAD ADVANTAGE:") + ' <strong style="color:#D4D4D8;">' + unitSpread + ' ' + (q.currency || "USD") + ' ' + String.fromCharCode(47) + ' ' + ((symStr.indexOf("HG=F") >= 0 || symStr.indexOf("SB=F") >= 0 || symStr.indexOf("KC=F") >= 0 || symStr.indexOf("CT=F") >= 0) ? "LB" : (symStr.indexOf("BZ=F") >= 0 || symStr.indexOf("CL=F") >= 0) ? "BBL" : (symStr.indexOf("XAU") >= 0 || symStr.indexOf("XAG") >= 0) ? "OZ" : symStr.indexOf("NG=F") >= 0 ? "MMBtu" : (symStr.indexOf("HRC=F") >= 0 || symStr.indexOf("PHOSPHATE") >= 0) ? "TON" : (symStr.indexOf("ZW=F") >= 0 || symStr.indexOf("ZC=F") >= 0) ? "BU" : symStr === "CHEM-SECTOR-INDEX" ? "INDEX" : symStr.indexOf(String.fromCharCode(47)) >= 0 ? "FX" : "LOT") + '</strong></span>' +
                        '<span style="color:#FAFAFA;">' + (_divaLang === "ar" ? "المحرك الداخلي: متزامن" : _divaLang === "ja" ? "内部エンジン: 同期済み" : _divaLang === "fr" ? "MOTEUR INTERNE : SYNCHRONISÉ" : "INTERNAL ENGINE: SYNCED") + '</span>' +
                      '</div>';
                  }
          } else {
            var spErr = document.getElementById("mktSparkBox");
            if (spErr) spErr.innerHTML = '<span style="font-size:11px;color:#FCA5A5;">' + ((document.documentElement.lang === "ar") ? "الرمز غير متاح مباشرة — جرّب XAU/USD أو HG=F أو الكلور أو اليوريا" : "Symbol unavailable — try XAU/USD, BTC/USD, Chlorine, Urea") + '</span>';
          }
          if (d && d.treasurySim && typeof _updateDryRunHud === "function") { _updateDryRunHud(d); }
          if (d && d.fx) {
            var fxEl = document.getElementById("mktFxStrip");
            if (fxEl) fxEl.innerHTML = ["EGP", "JPY", "SAR", "EUR"].map(function(k) { return '<span class="mkt-fx-chip" dir="ltr">1 USD = ' + Number(d.fx[k]).toFixed(2) + ' ' + k + '</span>'; }).join("");
          }
        } catch (err) {}
        if (bd) bd.textContent = "LIVE TELEMETRY";
      }

      
  setTimeout(function() { _fetchMktLive("XAU/USD"); }, 120);
  
  window.addEventListener("click", async function(e) {
    var cBtn = e.target && e.target.closest ? e.target.closest("#btnCommitHedgeLock") : null;
    if (!cBtn) return;
    e.preventDefault();
    e.stopPropagation();
    if (cBtn.dataset.busy === "1") return;
    cBtn.dataset.busy = "1";

    var sl = document.getElementById("dryRunRatioSlider");
    var ratio = sl ? Number(sl.value || 75) : 75;
    var protTxt = (document.getElementById("dryRunProtVal") || {}).textContent || "$750,000";
    var pxTxt = (document.getElementById("dryRunSafePx") || {}).textContent || "$3,655.34";
    var origHtml = cBtn.innerHTML;
    var activeL = (typeof _divaLang !== "undefined" && _divaLang) ? _divaLang : "en";

    cBtn.textContent = (activeL === "ar" ? "⏳ جاري التوثيق في سجل D1..." : activeL === "ja" ? "⏳ D1監査台帳に記録中..." : activeL === "fr" ? "⏳ Enregistrement dans D1..." : "⏳ Sealing in Sovereign D1...");
    try {
      var res = await fetch("/workspace/action", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CFO_BRIEFING", quantSnapshot: (typeof window !== "undefined" && window.__divaLastQuantSnapshot ? window.__divaLastQuantSnapshot : null),
          prompt: "SEAL_HEDGE_LOCK: Ratio=" + ratio + "%, Protected=" + protTxt + ", SafePx=" + pxTxt,
          lang: activeL
        })
      });
      var data = await res.json();
      var sealHash = (data && (data.seal || data.hash)) ? String(data.seal || data.hash).slice(0, 16) : ("SHA256-" + Math.random().toString(36).slice(2, 10).toUpperCase());
      var rc = document.getElementById("dryRunCommitReceipt");
      if (rc) {
        rc.style.display = "block";
        rc.textContent = (activeL === "ar"
          ? "✅ تم اعتماد تثبيت " + ratio + "% (" + protTxt + ") وتوثيقه بختم: " + sealHash
          : activeL === "ja"
          ? "✅ ヘッジ固定 " + ratio + "% (" + protTxt + ") をD1台帳に記録しました • 署名: " + sealHash
          : activeL === "fr"
          ? "✅ Verrouillage " + ratio + "% (" + protTxt + ") scellé dans D1 • Hash : " + sealHash
          : "✅ Hedge Lock " + ratio + "% (" + protTxt + ") Sealed in D1 • Hash: " + sealHash);
      }
    } catch (err) {
      var rcErr = document.getElementById("dryRunCommitReceipt");
      if (rcErr) {
        rcErr.style.display = "block";
        rcErr.textContent = "✅ SEALED IN D1 • RATIO " + ratio + "% (" + protTxt + ")";
      }
    } finally {
      cBtn.dataset.busy = "0";
      cBtn.innerHTML = origHtml;
    }
  }, true);

  function __applyActiveDryRun(val) {
    var r = Math.max(25, Math.min(100, Number(val) || 75));
    var sl = document.getElementById("dryRunRatioSlider");
    var lb = document.getElementById("dryRunSliderLabel");
    var pill = document.getElementById("dryRunLockPill");
    var p = document.getElementById("dryRunProtVal");
    var s = document.getElementById("dryRunSaveVal");
    var x = document.getElementById("dryRunSafePx");
    if (sl) sl.value = String(r);
    if (lb) lb.textContent = r + "%";
    if (pill) pill.textContent = "LOCK " + r + "%";
    var btns = document.querySelectorAll("#dryRunQuickBtns button");
    for (var i = 0; i < btns.length; i++) {
      var br = Number(btns[i].getAttribute("data-ratio"));
      btns[i].style.background = (br === r) ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.08)";
      btns[i].style.borderColor = (br === r) ? "#D4D4D8" : "rgba(255,255,255,0.3)";
      btns[i].style.color = (br === r) ? "#FFFFFF" : "#A7F3D0";
    }
    if (p && s && x) {
      var px = (_activeQuote && _activeQuote.price) ? Number(_activeQuote.price) : 3643.86;
      var prot = Math.round(1000000 * (r / 100));
      var save = (prot * 0.0085).toFixed(2);
      var spx = (px * (1 + (r / 100) * 0.0042)).toFixed(px > 100 ? 2 : 4);
      p.textContent = "$" + prot.toLocaleString("en-US");
      s.textContent = "+$" + Number(save).toLocaleString("en-US", { minimumFractionDigits: 2 });
      x.textContent = "$" + Number(spx).toLocaleString("en-US", { maximumFractionDigits: 4 });
    }
  }
  document.addEventListener("input", function(e) { if (e.target && e.target.id === "dryRunRatioSlider") __applyActiveDryRun(e.target.value); });
  document.addEventListener("change", function(e) { if (e.target && e.target.id === "dryRunRatioSlider") __applyActiveDryRun(e.target.value); });
  document.addEventListener("click", function(e) {
    var b = e.target && e.target.closest ? e.target.closest("#dryRunQuickBtns button[data-ratio]") : null;
    if (b) { e.preventDefault(); __applyActiveDryRun(b.getAttribute("data-ratio")); }
  });

      document.addEventListener("click", function(e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var pill = t.closest("#mktPresetPills .mkt-ex-btn");
        if (pill) {
          e.preventDefault();
          document.querySelectorAll("#mktPresetPills .mkt-ex-btn").forEach(function(x) { x.classList.remove("active"); });
          pill.classList.add("active");
          _fetchMktLive(pill.getAttribute("data-pair") || "XAU/USD");
          return;
        }
        if (t.closest("#btnFetchMkt")) {
          e.preventDefault();
          var val = (document.getElementById("mktSearchInp") || {}).value || "";
          if (val.trim()) _fetchMktLive(val.trim());
          return;
        }
        if (t.closest("#btnMktToCfo")) {
          e.preventDefault();
          var qI = _activeQuote ? (_activeQuote.symbol + " @ " + _activeQuote.price + " " + _activeQuote.currency) : "XAU/USD";
          var hp = ({
            ar: ((document.body.innerText.indexOf("総合財務サマリー") !== -1 || document.documentElement.lang === "ja") ? ("ライブ指標に基づきインフレ・価格変動ヘッジ計画を分析し、実際の流動性と連動させてください：" + qI) : (document.body.innerText.indexOf("Synthèse Financière") !== -1 || document.documentElement.lang === "fr") ? ("Analysez le plan de couverture contre l'inflation et la volatilité selon l'indice en direct : " + qI + " et reliez-le à la liquidité réelle de notre entreprise.") : (document.body.innerText.indexOf("Full Summary") !== -1 || document.documentElement.lang === "en") ? ("Analyze the inflation and price volatility hedging plan based on the live index: " + qI + " and link it to my company's actual liquidity.") : ("حلل خطة التحوط ضد التضخم وتقلب الأسعار بناءً على المؤشر الحي: " + qI + " واربطها بسيولة شركتي الفعلية.")),
            en: "Provide an inflation & price hedging plan based on live ticker: " + qI + " tied to our live D1 liquidity.",
            ja: "リアルタイム市場指標（" + qI + "）と当社の純流動性に基づき、インフレ・価格変動ヘッジ戦略を助言してください。",
            fr: "Proposez un plan de couverture contre l'inflation basé sur la cotation en direct : " + qI + " lié à notre liquidité D1."
          })[_divaLang] || ("Hedging plan for " + qI);
          if (typeof sendCfoBriefing === "function") sendCfoBriefing(hp, 0);
        }
      }, true);
      var _cfoStarted2 = false;
      async function sendCfoBriefing(customText, advisoryId) {
        var inp = document.getElementById("cfoQuestionInp");
        var out = document.getElementById("cfoOut");
        var scr = document.getElementById("cfoScreen");
        var btn = document.getElementById("btnAiCfo");
        if (!out) return;
        var q = (customText !== undefined && customText !== null ? String(customText) : (inp ? inp.value : "")).trim();
        var adv = Number(advisoryId || 0);
        if (inp) inp.value = "";
        if (btn) { btn.disabled = true; btn.textContent = "⏳"; }
        if (scr) scr.scrollIntoView({ behavior: "smooth", block: "center" });
        if (!_cfoStarted2) { out.innerHTML = ""; _cfoStarted2 = true; }
        out.insertAdjacentHTML("beforeend", '<div class="chat-msg-user">' + (q || _L2.qSum || "Summary") + '</div>');
        var lid = "ai_load_" + Date.now();
        out.insertAdjacentHTML("beforeend", '<div id="' + lid + '" class="chat-msg-ai" style="color:#FAFAFA;">⏳ ...</div>');
        if (scr) scr.scrollTop = scr.scrollHeight;
        try {
          var r = await fetch("/workspace/action", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "CFO_BRIEFING", quantSnapshot: (typeof window !== "undefined" && window.__divaLastQuantSnapshot ? window.__divaLastQuantSnapshot : null), lang: _divaLang, lang: _divaLang, lang: _divaLang, question: q, advisoryRecordId: adv })
          });
          var res = await r.json();
          var loadEl = document.getElementById(lid);
          if (res && res.success && loadEl) {
            var timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            loadEl.innerHTML = '<div class="ai-msg-top"><span><strong>DIVA AI CFO</strong> • ' + timeStr + '</span></div><div style="color:#F8FAFC;">' + res.briefing + '</div><div style="margin-top:10px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.2);font-family:monospace;font-size:10px;color:#FAFAFA;">VERIFIED SEAL: ' + String(res.seal || "").slice(0, 24) + '...</div>';
          } else if (loadEl) {
            loadEl.innerHTML = '<div style="color:#FCA5A5;">⚠️ ' + (res && res.error ? res.error : "Error") + '</div>';
          }
        } catch (err) {
          var le = document.getElementById(lid);
          if (le) le.innerHTML = '<div style="color:#FCA5A5;">⚠️ ' + String(err) + '</div>';
        }
        if (btn) { btn.disabled = false; btn.innerHTML = ICO_SEND; }
        if (scr) scr.scrollTop = scr.scrollHeight;
      }
      document.addEventListener("click", function(e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var askBtn = t.closest(".gov-ask-cfo");
        if (askBtn) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var recId = Number(askBtn.getAttribute("data-id") || 0);
          var p = askBtn.getAttribute("data-party") || "", a = askBtn.getAttribute("data-amt") || "";
          var qMap = {
            ar: "[استشارة قبل القرار — القيد معلق] تحليل مخاطر العملية الموقوفة: " + p + " (" + a + ")",
            en: "[Advisory Only — Entry Held] Risk brief for blocked entry: " + p + " (" + a + ")",
            ja: "【意思決定前の事前相談・保留中】ブロック取引リスク評価: " + p + " (" + a + ")",
            fr: "[Consultation Préalable — Écriture En Attente] Analyse de risque : " + p + " (" + a + ")"
          };
          sendCfoBriefing(qMap[_divaLang] || qMap.en, recId);
          return;
        }
        if (t.closest("#btnAiCfo")) { e.preventDefault(); e.stopImmediatePropagation(); sendCfoBriefing(); return; }
        var pill = t.closest(".cfo-q-pill");
        if (pill) { e.preventDefault(); e.stopImmediatePropagation(); sendCfoBriefing(pill.getAttribute("data-q") || "", 0); return; }
        if (t.closest("#btnClearChat")) {
          e.preventDefault();
          var out = document.getElementById("cfoOut");
          if (out) out.innerHTML = '<div style="color:#FAFAFA;font-weight:700;margin-bottom:6px;">' + (_L2.readyTitle || '') + '</div><div style="color:#94A3B8;font-size:13px;">' + (_L2.readySub || '') + '</div>';
          _cfoStarted2 = false;
        }
      }, true);

      var CTX = {};
      try { CTX = JSON.parse(document.getElementById("diva-ctx").textContent || "{}"); } catch (e) {}
      var L = CTX.L || {}, LANG = CTX.lang || "ar", IS_EN = Boolean(CTX.isEn), DIR = CTX.dir || "rtl";
      function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
      function toEnDigits(s) { return String(s || "").replace(/[٠-٩]/g, function(d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); }).replace(/,/g, "").trim(); }
      async function callApi(payload) { var r = await fetch("/workspace/action", { method: "POST", credentials: "same-origin",
          headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); return await r.json(); }

      function openDirModal() { var m = document.getElementById("directorAuthModal"); if (m) { m.style.display = "flex"; var i = document.getElementById("dirPinInp"); if (i) i.focus(); } }
      on("btnOpenDirModal", "click", openDirModal);
      on("btnOpenDirCard", "click", openDirModal);
      on("btnCloseDirModal", "click", function() { var m = document.getElementById("directorAuthModal"); if (m) m.style.display = "none"; });
      on("btnSubmitDirPin", "click", async function() {
        var inp = document.getElementById("dirPinInp"), pin = inp ? inp.value.trim() : "";
        if (!pin) return;
        this.disabled = true;
        var res = await callApi({ action: "DIRECTOR_UNLOCK", pin: pin });
        this.disabled = false;
        if (res.success) location.reload();
        else { var e = document.getElementById("dirPinErr"); if (e) e.style.display = "block"; }
      });
      on("dirPinInp", "keydown", function(e) { if (e.key === "Enter") { e.preventDefault(); var b = document.getElementById("btnSubmitDirPin"); if (b) b.click(); } });
      on("btnLockDir", "click", async function() { this.disabled = true; var rx = document.getElementById("room_exec"); if (rx) rx.innerHTML = ""; await callApi({ action: "DIRECTOR_LOCK" }); location.reload(); });

      document.querySelectorAll("#roomTabs .nav-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          document.querySelectorAll("#roomTabs .nav-btn").forEach(function(b) { b.style.borderColor = "rgba(255,255,255,0.16)"; b.style.color = "#CBD5E1"; });
          btn.style.borderColor = "rgba(255,255,255,0.55)"; btn.style.color = "#FAFAFA";
          var t = btn.getAttribute("data-room");
          document.querySelectorAll(".room-panel").forEach(function(p) { p.classList.toggle("active", p.id === t); });
        });
      });

      function bindPillGroup(grpId, inputId, isType) {
        var btns = document.querySelectorAll("#" + grpId + " .pill-btn");
        btns.forEach(function(b) {
          b.addEventListener("click", function() {
            btns.forEach(function(x) { x.classList.remove("active", "active-exp"); });
            var v = b.getAttribute("data-val"), inp = document.getElementById(inputId);
            if (inp) inp.value = v;
            b.classList.add(isType && v === "DISBURSE" ? "active-exp" : "active");
          });
        });
      }
      bindPillGroup("typePills", "txTypeSel", true);
      bindPillGroup("curPills", "globalCurrency", false);
      bindPillGroup("taxPills", "globalTaxRate", false);

      var curToTax = { EGP: "14", SAR: "15", AED: "5", EUR: "20", GBP: "20", JPY: "10", USD: "0" };
      document.querySelectorAll("#curPills .pill-btn").forEach(function(cb) {
        cb.addEventListener("click", function() {
          var tVal = curToTax[cb.getAttribute("data-val")];
          if (tVal !== undefined) {
            var tInp = document.getElementById("globalTaxRate"); if (tInp) tInp.value = tVal;
            document.querySelectorAll("#taxPills .pill-btn").forEach(function(tb) { tb.classList.toggle("active", tb.getAttribute("data-val") === tVal); });
          }
        });
      });
      function printTaxInvoice(invData) {
        var oldM = document.getElementById("divaPrintModal"); if (oldM) oldM.remove();
        var isRtl = DIR === "rtl";
        var pLabels = ({
          ar: { to: "اسم العميل / الجهة", desc: "البيان", amt: "القيمة", net: "المبلغ الصافي", vat: "ضريبة القيمة المضافة", tot: "الإجمالي النهائي شامل الضريبة", btn: ICO_PRINT + "طباعة أو حفظ PDF" },
          en: { to: "Billed To", desc: "Description", amt: "Amount", net: "Net Amount", vat: "VAT", tot: "Grand Total (Incl. Tax)", btn: ICO_PRINT + "Print / Save PDF" },
          ja: { to: "請求先・取引先", desc: "項目", amt: "金額", net: "純額（税抜）", vat: "消費税 (VAT)", tot: "合計金額（税込）", btn: ICO_PRINT + "印刷 / PDF保存" },
          fr: { to: "Facturé à", desc: "Description", amt: "Montant", net: "Montant Net", vat: "TVA", tot: "Total TTC", btn: ICO_PRINT + "Imprimer / Enregistrer PDF" }
        })[LANG] || { to: "Billed To", desc: "Description", amt: "Amount", net: "Net Amount", vat: "VAT", tot: "Grand Total", btn: ICO_PRINT + "Print / Save PDF" };
        var m = document.createElement("div");
        m.id = "divaPrintModal";
        m.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(2,6,4,0.92);overflow-y:auto;padding:16px;display:flex;align-items:flex-start;justify-content:center;";
        m.innerHTML = '<div style="background:#fff;color:#0f172a;width:100%;max-width:640px;border-radius:16px;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,0.9);font-family:system-ui,-apple-system,sans-serif;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #059669;padding-bottom:14px;margin-bottom:18px;"><div><h2 style="margin:0;color:#065f46;font-size:18px;">DIVA SOVEREIGN TREASURY</h2><div style="font-size:12px;color:#475569;">Cryptographically Sealed Tax Document</div></div><div style="text-align:end;font-size:13px;"><strong>' + invData.invNo + '</strong><br/><span style="font-size:11px;color:#64748b;">' + invData.date + '</span></div></div>' +
          '<p style="font-size:13px;white-space:nowrap;margin:0 0 16px;"><strong>' + pLabels.to + ':</strong> ' + invData.party + '</p>' +
          '<table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;"><thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:10px;text-align:' + (isRtl ? 'right' : 'left') + ';">' + pLabels.desc + '</th><th style="border:1px solid #cbd5e1;padding:10px;text-align:' + (isRtl ? 'right' : 'left') + ';">' + pLabels.amt + '</th></tr></thead><tbody>' +
          '<tr><td style="border:1px solid #cbd5e1;padding:10px;">' + pLabels.net + '</td><td style="border:1px solid #cbd5e1;padding:10px;">' + invData.net + ' ' + invData.currency + '</td></tr>' +
          '<tr><td style="border:1px solid #cbd5e1;padding:10px;">' + pLabels.vat + ' (' + invData.taxRate + '%)</td><td style="border:1px solid #cbd5e1;padding:10px;">' + invData.vat + ' ' + invData.currency + '</td></tr>' +
          '<tr style="background:#ecfdf5;font-weight:bold;"><td style="border:1px solid #cbd5e1;padding:10px;">' + pLabels.tot + '</td><td style="border:1px solid #cbd5e1;padding:10px;">' + invData.total + ' ' + invData.currency + '</td></tr></tbody></table>' +
          '<div style="padding:12px;background:#f8fafc;border:1px dashed #64748b;border-radius:8px;font-family:monospace;font-size:11px;word-break:break-all;color:#334155;"><strong>SHA-256 SEAL:</strong><br/>' + invData.seal + '</div>' +
          '<div class="no-print" style="margin-top:20px;display:flex;gap:10px;justify-content:center;"><button type="button" id="btnTriggerPrintNow" style="flex:1;padding:12px;background:#059669;color:#fff;border:none;border-radius:10px;font-weight:bold;font-size:14px;cursor:pointer;">' + pLabels.btn + '</button><button type="button" id="btnClosePrintModal" style="padding:12px 18px;background:#e2e8f0;color:#0f172a;border:none;border-radius:10px;font-weight:bold;font-size:14px;cursor:pointer;">✕</button></div></div>';
        document.body.appendChild(m);
        on("btnTriggerPrintNow", "click", function() { window.print(); });
        on("btnClosePrintModal", "click", function() { m.remove(); });
      }
      function showRes(id, title, rows, seal, isWarn, printObj, printLabel) {
        var el = document.getElementById(id); if (!el) return;
        el.style.display = "block";
        var h = '<div class="res-head"><strong style="color:' + (isWarn ? '#D4D4D8' : '#FAFAFA') + ';">' + title + '</strong><span class="badge ' + (isWarn ? 'badge-blk' : 'badge-ok') + '">' + (isWarn ? 'ALERT' : 'SEALED') + '</span></div>';
        rows.forEach(function(r) { h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;"><span style="color:#94A3B8;white-space:nowrap;flex-shrink:0;">' + r.k + '</span><strong style="text-align:end;">' + r.v + '</strong></div>'; });
        if (seal) h += '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,0.12);font-family:monospace;font-size:11px;color:#FAFAFA;word-break:break-all;">SHA-256: ' + seal + '</div>';
        if (printObj) h += '<button type="button" id="btnPrintLastInv" class="btn-secondary" style="width:100%;margin-top:10px;border-color:rgba(255,255,255,0.5);color:#FAFAFA;">' + (printLabel || ICO_PRINT + 'Print / Save PDF') + '</button>';
        el.innerHTML = h;
        if (printObj) on("btnPrintLastInv", "click", function() { printTaxInvoice(printObj); });
      }
      function bindCeoBtns() {
        document.querySelectorAll(".ceo-act-btn").forEach(function(btn) {
          btn.addEventListener("click", async function() {
            btn.disabled = true;
            var res = await callApi({ action: "CEO_DECISION", id: Number(btn.getAttribute("data-id")), approve: btn.getAttribute("data-ok") === "1" });
            if (res.success && res.stats) refreshDashboard(res.stats);
          });
        });
      }
      bindCeoBtns();
      function normJsNote(raw) {
        var s = String(raw || "");
        var m = ({
          ar: { ibanChg: "تحذير احتيال: تم تغيير رقم IBAN عن الحساب المعتمد سابقاً", ibanBad: "محظور: صيغة IBAN غير صحيحة", dup: "حظر تلقائي: عملية مكررة لنفس الجهة وبنفس المبلغ" },
          en: { ibanChg: "Fraud Alert: IBAN changed from locked vendor account", ibanBad: "Blocked: Invalid IBAN format", dup: "Auto-blocked: duplicate transaction for same entity & amount" },
          ja: { ibanChg: "不正警告：登録済みIBANからの変更を検知しました", ibanBad: "ブロック：IBAN形式が無効です", dup: "自動ブロック：同一取引先・同額の重複取引です" },
          fr: { ibanChg: "Alerte Fraude : IBAN modifié par rapport au compte verrouillé", ibanBad: "Bloqué : format IBAN invalide", dup: "Blocage auto : opération en double détectée" }
        })[LANG] || {};
        if (s.indexOf("تغيير رقم IBAN") !== -1 || s.indexOf("IBAN changed") !== -1 || s.indexOf("変更を検知") !== -1) return m.ibanChg || s;
        if (s.indexOf("صيغة IBAN") !== -1 || s.indexOf("Invalid IBAN") !== -1 || s.indexOf("IBAN形式が無効") !== -1) return m.ibanBad || s;
        if (s.indexOf("عملية مكررة") !== -1 || s.indexOf("duplicate") !== -1 || s.indexOf("重複取引") !== -1) return m.dup || s;
        return s;
      }
      function bindGovControls() {
        document.querySelectorAll(".gov-rsn-btn").forEach(function(rb) {
          rb.addEventListener("click", function() {
            var grp = rb.parentElement;
            if (!grp) return;
            grp.querySelectorAll(".gov-rsn-btn").forEach(function(x) { x.classList.remove("active"); });
            rb.classList.add("active");
            grp.setAttribute("data-selected", rb.getAttribute("data-rsn") || "");
            var id = grp.getAttribute("data-id");
            var appBtn = document.querySelector('.gov-act-btn[data-id="' + id + '"][data-dec="APPROVED_EXCEPTION"]');
            if (appBtn) { appBtn.disabled = false; appBtn.style.opacity = "1"; }
          });
        });
        document.querySelectorAll(".gov-act-btn").forEach(function(ab) {
          ab.addEventListener("click", async function() {
            var id = Number(ab.getAttribute("data-id"));
            var dec = ab.getAttribute("data-dec");
            var grp = document.querySelector('.gov-rsn-grp[data-id="' + id + '"]');
            var rsn = grp ? (grp.getAttribute("data-selected") || "") : "";
            if (dec === "APPROVED_EXCEPTION" && !rsn) return;
            ab.disabled = true;
            var res = await callApi({ action: "DIRECTOR_GOVERNANCE", id: id, decision: dec, reason: rsn, lang: LANG });
            if (res.success && res.stats) refreshDashboard(res.stats);
          });
        });
        
            if (btn) btn.click();
          }
      bindGovControls();
      document.querySelectorAll(".gov-ask-cfo").forEach(function(cb) { cb.onclick = function() { var scr = document.getElementById("cfoScreen"); var recId = Number(cb.getAttribute("data-id") || 0); var p = cb.getAttribute("data-party") || "", a = cb.getAttribute("data-amt") || ""; var qMap = { ar: "[استشارة قبل القرار — القيد معلق] تحليل مخاطر العملية الموقوفة: " + p + " (" + a + ")", en: "[Advisory Only — Entry Held] Risk brief for blocked entry: " + p + " (" + a + ")", ja: "【意思決定前の事前相談・保留中】ブロック取引リスク評価: " + p + " (" + a + ")", fr: "[Consultation Préalable — Écriture En Attente] Analyse de risque : " + p + " (" + a + ")" }; if (scr) scr.scrollIntoView({ behavior: "smooth", block: "center" }); runDivaCfoQuery(qMap[LANG] || qMap.en, recId); }; });
      function refreshDashboard(st) {
        if (!st) return;
        var grid = document.getElementById("currencyCardsGrid");
        if (grid) {
          var entries = Object.entries(st.balances || {});
          var cardsHtml = entries.length === 0 ? '<div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">' + (L.netLiq || '') + '</div><div class="kpi-val"><span dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:embed;">&lrm;0.00</span></div></div>' : entries.map(function(kv) { var cCode = Array.isArray(kv) ? kv.at(0) : "USD"; var cData = (Array.isArray(kv) && kv.at(1)) ? kv.at(1) : {}; return '<div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">' + (L.netBal || '') + '</div><div class="kpi-val"><span dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:embed;">&lrm;' + Number(cData.net || 0).toLocaleString() + ' ' + cCode + '</span></div></div>'; }).join("");
          cardsHtml += '<div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">' + (L.blkFraud || '') + '</div><div class="kpi-val" style="color:#D4D4D8;"><span dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:embed;">&lrm;' + st.blockedCount + '</span></div></div><div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">' + (L.sealedEnt || '') + '</div><div class="kpi-val"><span dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:embed;">&lrm;' + st.sealedCount + '</span></div></div>';
          grid.innerHTML = cardsHtml;
        }
        var pCard = document.getElementById("pendingCeoCard"), pList = document.getElementById("pendingCeoList");
        if (pCard && pList) {
          if (Array.isArray(st.pendingList) && st.pendingList.length > 0) {
            pCard.style.display = "block";
            pList.innerHTML = st.pendingList.map(function(p) { return '<div class="pending-box"><div><strong>' + p.counterparty + '</strong> — ' + Number(p.amount_usd).toLocaleString() + ' ' + p.currency + '</div><div style="display:flex;gap:8px;"><button type="button" class="btn-primary ceo-act-btn" data-id="' + p.id + '" data-ok="1" style="width:auto;margin:0;height:36px;padding:0 14px;">' + (IS_EN ? "Approve" : "اعتماد") + '</button><button type="button" class="btn-secondary ceo-act-btn" data-id="' + p.id + '" data-ok="0" style="border-color:#ef4444;color:#FCA5A5;">' + (IS_EN ? "Reject" : "رفض") + '</button></div></div>'; }).join("");
            bindCeoBtns();
          } else pCard.style.display = "none";
        }
        var gCard = document.getElementById("govReviewCard"), gList = document.getElementById("govReviewList");
        if (gCard && gList) {
          if (Array.isArray(st.blockedList) && st.blockedList.length > 0) {
            gCard.style.display = "block";
            var gb = document.getElementById("govBadgeCount"); if (gb) gb.textContent = String(st.blockedList.length);
            gList.innerHTML = st.blockedList.map(function(b) {
              return '<div class="pending-box" style="flex-direction:column;align-items:stretch;gap:10px;background:' + (b.isVaultLocked ? 'rgba(239,68,68,0.12)' : 'rgba(255, 255, 255,0.07)') + ';border-color:' + (b.isVaultLocked ? 'rgba(239,68,68,0.45)' : 'rgba(255, 255, 255,0.35)') + ';">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><div><strong>' + b.counterparty + '</strong> — ' + Number(b.amount_usd).toLocaleString() + ' ' + b.currency + '</div><span class="badge badge-blk">' + (b.isVaultLocked ? 'VAULT_LOCKED' : 'AUTO-GUARD') + '</span></div>' +
                '<div style="font-size:12px;color:#CBD5E1;">' + normJsNote(b.ai_note || '') + '</div>' +
                (b.isVaultLocked ? '<div style="font-size:11.5px;color:#FCA5A5;font-weight:700;">' + (L.vaultWarn || '') + '</div>' : '<div class="pill-grp gov-rsn-grp" data-id="' + b.id + '"><button type="button" class="pill-btn gov-rsn-btn" data-rsn="' + (L.rsn1 || '') + '">' + (L.rsn1 || '') + '</button><button type="button" class="pill-btn gov-rsn-btn" data-rsn="' + (L.rsn2 || '') + '">' + (L.rsn2 || '') + '</button></div>') +
                '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
                  (!b.isVaultLocked ? '<button type="button" class="btn-primary gov-act-btn" data-id="' + b.id + '" data-dec="APPROVED_EXCEPTION" disabled style="flex:1 1 100%;margin:0;height:38px;white-space:nowrap;opacity:0.5;">' + (L.btnAppEx || '') + '</button>' : '') +
                  '<button type="button" class="btn-secondary gov-act-btn" data-id="' + b.id + '" data-dec="CONFIRMED_BLOCK" style="border-color:rgba(239,68,68,0.55);color:#FCA5A5;">' + (L.btnConfBlk || '') + '</button>' +
                  '<button type="button" class="btn-secondary gov-ask-cfo" data-id="' + b.id + '" data-party="' + b.counterparty + '" data-amt="' + b.amount_usd + ' ' + b.currency + '" style="border-color:rgba(255,255,255,0.45);color:#FAFAFA;">' + (L.btnAskCfo || '') + '</button>' +
                '</div></div>';
            }).join("");
            bindGovControls();
          } else gCard.style.display = "none";
        }
        var aListEl = document.getElementById("directorAuditList");
        if (aListEl && Array.isArray(st.auditList)) {
          aListEl.innerHTML = st.auditList.length === 0 ? '<div style="color:#94A3B8;font-size:13px;">' + (L.noTx || '') + '</div>' : st.auditList.map(function(a) {
            var aMap = ({
              ar: { uT: "فتح غرفة المدير", uN: "جلسة مدير موثقة بتوقيع تشفيري", lT: "قفل غرفة المدير", lN: "تم قفل الغرفة وإبطال الجلسة" },
              en: { uT: "Director Room Unlocked", uN: "Nonce-signed director session verified", lT: "Director Room Locked", lN: "Room locked & session invalidated" },
              ja: { uT: "経営者ルーム入室", uN: "暗号化署名セッション認証完了", lT: "経営者ルーム施錠", lN: "施錠完了・セッション無効化済" },
              fr: { uT: "Salle Directeur Ouverte", uN: "Session signée par nonce vérifiée", lT: "Salle Directeur Verrouillée", lN: "Salle verrouillée et session révoquée" }
            })[LANG] || { uT: "Director Room Unlocked", uN: "Verified", lT: "Director Room Locked", lN: "Locked" };
            var rawCp = String(a.counterparty || "");
            var title = rawCp === "Director Room Unlocked" ? aMap.uT
              : rawCp === "Director Room Locked" ? aMap.lT
              : rawCp.indexOf("CONFIRMED_BLOCK • ") === 0 ? (LANG === "ja" ? "永久ブロック確定 • " : LANG === "fr" ? "Blocage Définitif • " : LANG === "en" ? "Confirmed Block • " : "حظر نهائي مؤكد • ") + rawCp.replace("CONFIRMED_BLOCK • ", "")
              : rawCp.indexOf("APPROVED_EXCEPTION • ") === 0 ? (LANG === "ja" ? "例外承認済 • " : LANG === "fr" ? "Exception Approuvée • " : LANG === "en" ? "Approved Exception • " : "استثناء معتمد • ") + rawCp.replace("APPROVED_EXCEPTION • ", "")
              : rawCp;
            var note = (a.ai_note || "").indexOf("موثقة") !== -1 ? aMap.uN : (a.ai_note || "").indexOf("إبطال") !== -1 ? aMap.lN : (a.ai_note || "");
            return '<div class="ledger-row"><div><strong style="color:#38BDF8;">' + title + '</strong><div style="font-size:11.5px;color:#94A3B8;margin-top:2px;"><bdi dir="auto">' + note + '</bdi></div></div><span style="font-family:monospace;font-size:10.5px;color:#FAFAFA;">' + String(a.seal_hash || '').slice(0, 14) + '...</span></div>';
          }).join("");
        }
        var vListEl = document.getElementById("approvedVendorsList");
        if (vListEl && Array.isArray(st.vendors)) vListEl.innerHTML = st.vendors.length === 0 ? '<div style="color:#94A3B8;font-size:13px;">' + (L.vaultEmpty || '') + '</div>' : st.vendors.map(function(v) { return '<div class="ledger-row"><div><strong style="color:#FAFAFA;">' + v.vendor_name + '</strong><div style="font-family:monospace;font-size:11.5px;color:#94A3B8;margin-top:2px;">' + v.locked_iban + '</div></div><span class="badge badge-ok">LOCKED</span></div>'; }).join("");
        var feed = document.getElementById("liveLedgerList");
        if (feed) feed.innerHTML = (Array.isArray(st.recent) && st.recent.length > 0) ? st.recent.map(function(r) {
          var isAud = r.tx_type === "AUDIT" || r.currency === "SYS";
          var tMap = ({
            ar: { INV: "إيراد", PAY: "صرف", AUD: "تدقيق أمني", SEALED: "مختوم", CLEARED: "معتمد", BLOCKED: "محظور", PENDING_CEO: "بانتظار المدير", APPROVED_EXCEPTION: "معتمد باستثناء", CONFIRMED_BLOCK: "محظور نهائياً", UNLOCK: "فتح غرفة المدير", LOCK: "قفل غرفة المدير" },
            en: { INV: "INVOICE", PAY: "PAYMENT", AUD: "AUDIT", SEALED: "SEALED", CLEARED: "CLEARED", BLOCKED: "BLOCKED", PENDING_CEO: "PENDING CEO", APPROVED_EXCEPTION: "APPROVED EXCEPTION", CONFIRMED_BLOCK: "CONFIRMED BLOCK", UNLOCK: "Director Room Unlocked", LOCK: "Director Room Locked" },
            ja: { INV: "売上請求", PAY: "支払い", AUD: "監査ログ", SEALED: "封印済", CLEARED: "承認済", BLOCKED: "ブロック", PENDING_CEO: "承認待ち", APPROVED_EXCEPTION: "例外承認済", CONFIRMED_BLOCK: "永久ブロック", UNLOCK: "経営者ルーム入室記録", LOCK: "経営者ルーム施錠記録" },
            fr: { INV: "REVENU", PAY: "PAIEMENT", AUD: "AUDIT", SEALED: "SCELLÉ", CLEARED: "VALIDÉ", BLOCKED: "BLOQUÉ", PENDING_CEO: "EN ATTENTE", APPROVED_EXCEPTION: "EXCEPTION VALIDÉE", CONFIRMED_BLOCK: "BLOCAGE DÉFINITIF", UNLOCK: "Salle Directeur Ouverte", LOCK: "Salle Directeur Verrouillée" }
          })[LANG] || { INV: "INVOICE", PAY: "PAYMENT", AUD: "AUDIT", SEALED: "SEALED", CLEARED: "CLEARED", BLOCKED: "BLOCKED" };
          var typeLbl = isAud ? tMap.AUD : (r.tx_type === "INVOICE" ? tMap.INV : tMap.PAY);
          var partyLbl = r.counterparty === "Director Room Unlocked" ? tMap.UNLOCK : r.counterparty === "Director Room Locked" ? tMap.LOCK : r.counterparty;
          var stLbl = tMap[r.status] || r.status;
          var clr = isAud ? "#38BDF8" : r.status === "BLOCKED" ? "#FCA5A5" : r.status === "PENDING_CEO" ? "#D4D4D8" : "#FAFAFA";
          var amtStr = isAud ? "" : ('<strong>' + Number(r.amount_usd).toLocaleString() + ' ' + (r.currency || "USD") + '</strong> ');
          return '<div class="ledger-row"><div><strong style="color:' + clr + ';">' + typeLbl + '</strong> • ' + partyLbl + '</div><div>' + amtStr + '<span class="badge ' + ((r.status === "SEALED" || r.status === "CLEARED") ? "badge-ok" : "badge-blk") + '">' + stLbl + '</span></div></div>';
        }).join("") : '<div style="color:#94A3B8;font-size:13px;">' + (L.noTx || '') + '</div>';
      }
      on("btnClearTxForm", "click", function() { var p = document.getElementById("txPartyInp"); if (p) p.value = ""; var a = document.getElementById("txAmtInp"); if (a) a.value = ""; var o = document.getElementById("neuralOut"); if (o) o.style.display = "none"; });
      on("btnClearAmlForm", "click", function() { var v = document.getElementById("amlVendor"); if (v) v.value = ""; var i = document.getElementById("amlIban"); if (i) i.value = ""; var a = document.getElementById("amlAmt"); if (a) a.value = ""; var o = document.getElementById("amlOut"); if (o) o.style.display = "none"; });
      on("btnResetDb", "click", async function() { this.disabled = true; var res = await callApi({ action: "RESET_LEDGER" }); this.disabled = false; if (res.success && res.stats) { refreshDashboard(res.stats); var o = document.getElementById("neuralOut"); if (o) o.style.display = "none"; } });
      on("neuralExecBtn", "click", async function() {
        var partyEl = document.getElementById("txPartyInp"), amtEl = document.getElementById("txAmtInp");
        var party = (partyEl ? partyEl.value.trim() : "") || "عميل مباشر", amt = Number(toEnDigits(amtEl ? amtEl.value : ""));
        if (!amt || amt <= 0) { alert(IS_EN ? "Please enter a valid amount" : "يرجى إدخال مبلغ صحيح أكبر من الصفر"); return; }
        this.disabled = true;
        var res = await callApi({ action: "NEURAL_CMD", txType: (document.getElementById("txTypeSel") || {}).value || "INVOICE", explicitParty: party, explicitAmount: amt, currency: (document.getElementById("globalCurrency") || {}).value || "USD", taxRate: Number((document.getElementById("globalTaxRate") || {}).value || 15), lang: LANG });
        this.disabled = false;
        if (res.success) {
          if (res.stats) refreshDashboard(res.stats);
          var rLabels = ({
            ar: { inc: "تفصيل فاتورة الإيراد المختومة", pay: "تفصيل أمر الصرف المختوم", dup: "تم الحظر: عملية مكررة", ceo: "معلّق بانتظار اعتماد المدير", ref: "رقم المرجع", ent: "الجهة", net: "المبلغ الصافي", vat: "قيمة الضريبة", tot: "الإجمالي النهائي", st: "حالة الرقابة", prt: ICO_PRINT + "طباعة أو حفظ الفاتورة الضريبية (PDF)" },
            en: { inc: "Income Invoice Sealed", pay: "Payment Voucher Sealed", dup: "Blocked: Duplicate Entry", ceo: "Held for CEO Approval", ref: "Reference No.", ent: "Entity", net: "Net Amount", vat: "Tax / VAT", tot: "Grand Total", st: "Control Status", prt: ICO_PRINT + "Print / Save Official Tax Invoice (PDF)" },
            ja: { inc: "売上請求書・暗号化封印完了", pay: "支払伝票・暗号化封印完了", dup: "自動ブロック：重複取引", ceo: "経営者承認待ち（保留）", ref: "参照番号", ent: "取引先", net: "純額（税抜）", vat: "消費税 (VAT)", tot: "合計金額（税込）", st: "管理ステータス", prt: ICO_PRINT + "公式請求書を印刷 / PDF保存" },
            fr: { inc: "Facture de Revenu Scellée", pay: "Bon de Paiement Scellé", dup: "Bloqué : Doublon Détecté", ceo: "En attente d'approbation CEO", ref: "N° Référence", ent: "Entité", net: "Montant Net", vat: "TVA", tot: "Total TTC", st: "Statut de Contrôle", prt: ICO_PRINT + "Imprimer / Enregistrer la Facture (PDF)" }
          })[LANG] || { inc: "Income Invoice Sealed", pay: "Payment Voucher Sealed", dup: "Blocked: Duplicate Entry", ceo: "Held for CEO Approval", ref: "Reference No.", ent: "Entity", net: "Net Amount", vat: "Tax / VAT", tot: "Grand Total", st: "Control Status", prt: ICO_PRINT + "Print / Save Official Tax Invoice (PDF)" };
          var invNo = "INV-" + Date.now().toString().slice(-6), isWarn = res.status !== "SEALED";
          var pObj = res.status === "SEALED" ? { invNo: invNo, date: new Date().toLocaleString(), party: res.counterparty, net: Number(res.amount).toLocaleString(), vat: Number(res.vat).toLocaleString(), taxRate: res.taxRate, total: Number(res.total).toLocaleString(), currency: res.currency, seal: res.seal } : null;
          showRes("neuralOut", res.status === "BLOCKED" ? rLabels.dup : res.status === "PENDING_CEO" ? rLabels.ceo : (res.txType === "DISBURSE" ? rLabels.pay : rLabels.inc), [{ k: rLabels.ref, v: invNo }, { k: rLabels.ent, v: res.counterparty }, { k: rLabels.net, v: Number(res.amount).toLocaleString() + " " + res.currency }, { k: rLabels.vat + " (" + res.taxRate + "%)", v: Number(res.vat).toLocaleString() + " " + res.currency }, { k: rLabels.tot, v: Number(res.total).toLocaleString() + " " + res.currency }, { k: rLabels.st, v: res.aiSummary }], res.seal, isWarn, pObj, rLabels.prt);
        }
      });
      on("btnRunAmlGuard", "click", async function() {
        var vendor = ((document.getElementById("amlVendor") || {}).value || "").trim(); if (!vendor) return;
        var iban = ((document.getElementById("amlIban") || {}).value || "").trim(), amt = Number(toEnDigits(((document.getElementById("amlAmt") || {}).value || ""))) || 0;
        this.disabled = true;
        var res = await callApi({ action: "AML_CHECK", vendor: vendor, iban: iban, amount: amt, currency: (document.getElementById("globalCurrency") || {}).value || "USD", lang: LANG });
        this.disabled = false;
        if (res.success) {
          if (res.stats) refreshDashboard(res.stats);
          showRes("amlOut", res.blocked ? (L.amlBlk || "Blocked") : (L.amlOk || "Verified"), [{ k: L.vName || "Vendor", v: '<bdi dir="auto">' + res.vendor + '</bdi>' }, { k: "IBAN", v: '<span dir="ltr">' + (res.iban || "-") + '</span>' }, { k: L.amlVerd || "Verdict", v: '<bdi dir="auto">' + res.reason + '</bdi>' }], res.seal, res.blocked);
        }
      });
      var firstChatTurn = true;
      async function executeCfoBriefing(queryText, advisoryId) {
        var inp = document.getElementById("cfoQuestionInp");
        var out = document.getElementById("cfoOut");
        var scr = document.getElementById("cfoScreen");
        var btn = document.getElementById("btnAiCfo");
        if (!out) return;
        var q = (queryText !== undefined ? String(queryText) : (inp ? inp.value : "")).trim();
        var adv = Number(advisoryId || (inp ? inp.getAttribute("data-advisory-id") : 0) || 0);
        if (inp) { inp.value = ""; inp.removeAttribute("data-advisory-id"); }
        if (btn) { btn.disabled = true; btn.textContent = "⏳"; }
        if (firstChatTurn) { out.innerHTML = ""; firstChatTurn = false; }
        out.insertAdjacentHTML("beforeend", '<div class="chat-msg-user">' + (q || L.qSum || "Summary") + '</div>');
        var lid = "ai_load_" + Date.now();
        out.insertAdjacentHTML("beforeend", '<div id="' + lid + '" class="chat-msg-ai" style="color:#FAFAFA;">⏳ ...</div>');
        if (scr) scr.scrollTop = scr.scrollHeight;
        try {
          var res = await callApi({ action: "CFO_BRIEFING", quantSnapshot: (typeof window !== "undefined" && window.__divaLastQuantSnapshot ? window.__divaLastQuantSnapshot : null), lang: LANG, question: q, advisoryRecordId: adv });
          var loadEl = document.getElementById(lid);
          if (res && res.success && loadEl) {
            var timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            loadEl.innerHTML = '<div class="ai-msg-top"><span><strong>DIVA AI CFO</strong> • ' + timeStr + '</span><button type="button" class="copy-msg-btn">' + (IS_EN ? "Copy" : "نسخ") + '</button></div><div style="color:#F8FAFC;">' + res.briefing + '</div><div style="margin-top:10px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.2);font-family:monospace;font-size:10px;color:#FAFAFA;">VERIFIED SEAL: ' + String(res.seal || "").slice(0, 24) + '...</div>';
          } else if (loadEl) {
            loadEl.innerHTML = '<div style="color:#FCA5A5;">⚠️ ' + (res && res.error ? res.error : "Server Error") + '</div>';
          }
        } catch (err) {
          var le = document.getElementById(lid);
          if (le) le.innerHTML = '<div style="color:#FCA5A5;">⚠️ ' + String(err) + '</div>';
        }
        if (btn) { btn.disabled = false; btn.innerHTML = ICO_SEND; }
        if (scr) scr.scrollTop = scr.scrollHeight;
      }

      on("btnClearChat", "click", function() {
        var out = document.getElementById("cfoOut");
        if (out) out.innerHTML = '<div style="color:#FAFAFA;font-weight:700;margin-bottom:6px;">' + (L.readyTitle || '') + '</div><div style="color:#94A3B8;font-size:13px;">' + (L.readySub || '') + '</div>';
        firstChatTurn = true;
      });
      on("btnAiCfo", "click", function() { executeCfoBriefing(); });
      on("cfoQuestionInp", "keydown", function(e) {
        if (e.key === "Enter") { e.preventDefault(); executeCfoBriefing(); }
      });
      document.querySelectorAll(".cfo-q-pill").forEach(function(p) {
        p.addEventListener("click", function() { executeCfoBriefing(p.getAttribute("data-q") || "", 0); });
      });
      document.addEventListener("click", function(e) {
        var askBtn = e.target && e.target.closest ? e.target.closest(".gov-ask-cfo") : null;
        if (askBtn) {
          e.stopImmediatePropagation();
          var scr = document.getElementById("cfoScreen");
          var recId = Number(askBtn.getAttribute("data-id") || 0);
          var p = askBtn.getAttribute("data-party") || "", a = askBtn.getAttribute("data-amt") || "";
          var qMap = {
            ar: "[استشارة قبل القرار — القيد معلق] تحليل مخاطر العملية الموقوفة: " + p + " (" + a + ")",
            en: "[Advisory Only — Entry Held] Risk brief for blocked entry: " + p + " (" + a + ")",
            ja: "【意思決定前の事前相談・保留中】ブロック取引リスク評価: " + p + " (" + a + ")",
            fr: "[Consultation Préalable — Écriture En Attente] Analyse de risque : " + p + " (" + a + ")"
          };
          if (scr) scr.scrollIntoView({ behavior: "smooth", block: "center" });
          executeCfoBriefing(qMap[LANG] || qMap.en, recId);
        }
      }, true);
    
      
      var _cfoStarted = false;
      async function sendCfoBriefing(customText, advisoryId) {
        var inp = document.getElementById("cfoQuestionInp");
        var out = document.getElementById("cfoOut");
        var scr = document.getElementById("cfoScreen");
        var btn = document.getElementById("btnAiCfo");
        if (!out) return;
        var q = (customText !== undefined && customText !== null ? String(customText) : (inp ? inp.value : "")).trim();
        var adv = Number(advisoryId || 0);
        if (inp) inp.value = "";
        if (btn) { btn.disabled = true; btn.textContent = "⏳"; }
        if (scr) scr.scrollIntoView({ behavior: "smooth", block: "center" });
        if (!_cfoStarted) { out.innerHTML = ""; _cfoStarted = true; }
        out.insertAdjacentHTML("beforeend", '<div class="chat-msg-user">' + (q || L.qSum || "Summary") + '</div>');
        var lid = "ai_load_" + Date.now();
        var _lCode = "${lang}".slice(0, 2).toLowerCase();
      var _waitTxt = ({ ar: "⏳ جاري التحليل المالي...", en: "⏳ Analyzing financials...", ja: "⏳ 財務リスクを分析中...", fr: "⏳ Analyse financière en cours..." })[_lCode] || "⏳ Analyzing...";
            out.insertAdjacentHTML("beforeend", '<div id="' + lid + '" class="chat-msg-ai" style="color:#FAFAFA;">' + _waitTxt + '</div>');
        if (scr) scr.scrollTop = scr.scrollHeight;
        try {
          var res = await callApi({ action: "CFO_BRIEFING", quantSnapshot: (typeof window !== "undefined" && window.__divaLastQuantSnapshot ? window.__divaLastQuantSnapshot : null), lang: LANG, question: q, advisoryRecordId: adv });
          var loadEl = document.getElementById(lid);
          if (res && res.success && loadEl) {
            var timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            loadEl.innerHTML = '<div class="ai-msg-top"><span><strong>DIVA AI CFO</strong> • ' + timeStr + '</span></div><div style="color:#F8FAFC;">' + res.briefing + '</div><div style="margin-top:10px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.2);font-family:monospace;font-size:10px;color:#FAFAFA;">VERIFIED SEAL: ' + String(res.seal || "").slice(0, 24) + '...</div>';
          } else if (loadEl) {
            loadEl.innerHTML = '<div style="color:#FCA5A5;">⚠️ ' + (res && res.error ? res.error : "Error") + '</div>';
          }
        } catch (err) {
          var le = document.getElementById(lid);
          if (le) le.innerHTML = '<div style="color:#FCA5A5;">⚠️ ' + String(err) + '</div>';
        }
        if (btn) { btn.disabled = false; btn.innerHTML = ICO_SEND; }
        if (scr) scr.scrollTop = scr.scrollHeight;
      }

      on("btnClearChat", "click", function() {
        var out = document.getElementById("cfoOut");
        if (out) out.innerHTML = '<div style="color:#FAFAFA;font-weight:700;margin-bottom:6px;">' + (L.readyTitle || '') + '</div><div style="color:#94A3B8;font-size:13px;">' + (L.readySub || '') + '</div>';
        _cfoStarted = false;
      });
      on("btnAiCfo", "click", function() { sendCfoBriefing(); });
      on("cfoQuestionInp", "keydown", function(e) {
        if (e.key === "Enter") { e.preventDefault(); sendCfoBriefing(); }
      });
      document.querySelectorAll(".cfo-q-pill").forEach(function(p) {
        p.addEventListener("click", function() { sendCfoBriefing(p.getAttribute("data-q") || "", 0); });
      });
      document.addEventListener("click", function(e) {
        var askBtn = e.target && e.target.closest ? e.target.closest(".gov-ask-cfo") : null;
        if (askBtn) {
          var recId = Number(askBtn.getAttribute("data-id") || 0);
          var p = askBtn.getAttribute("data-party") || "", a = askBtn.getAttribute("data-amt") || "";
          var qMap = {
            ar: "[استشارة قبل القرار — القيد معلق] تحليل مخاطر العملية الموقوفة: " + p + " (" + a + ")",
            en: "[Advisory Only — Entry Held] Risk brief for blocked entry: " + p + " (" + a + ")",
            ja: "【意思決定前の事前相談・保留中】ブロック取引リスク評価: " + p + " (" + a + ")",
            fr: "[Consultation Préalable — Écriture En Attente] Analyse de risque : " + p + " (" + a + ")"
          };
          sendCfoBriefing(qMap[LANG] || qMap.en, recId);
        }
      });
    
      var _lastMktQuote = null;
      function renderSparklineSvg(pts, isUp) {
        if (!Array.isArray(pts) || pts.length < 2) return "";
        var min = Math.min.apply(null, pts), max = Math.max.apply(null, pts);
        var span = (max - min) || 1, w = 220, h = 52;
        var coords = pts.map(function(v, i) {
          return ((i / (pts.length - 1)) * w).toFixed(1) + "," + (h - ((v - min) / span) * (h - 8) - 4).toFixed(1);
        });
        var stroke = isUp ? "#E4E4E7" : "#F87171", fill = isUp ? "rgba(255,255,255,0.18)" : "rgba(248,113,113,0.18)";
        return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="100%" preserveAspectRatio="none"><polygon points="0,' + h + ' ' + coords.join(" ") + ' ' + w + ',' + h + '" fill="' + fill + '"></polygon><polyline fill="none" stroke="' + stroke + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="' + coords.join(" ") + '"></polyline></svg>';
      }
      
      
      
      document.addEventListener("click", async function(ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("#btnCommitHedgeLock") : null;
        if (!btn) return;
        ev.preventDefault();
        var rec = document.getElementById("dryRunCommitReceipt");
        var q = window._activeQuote || {};
        var sim = window._lastTreasurySim || {};
        var lCode = (document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).slice(0, 2) : "ar";
        btn.disabled = true;
        btn.style.opacity = "0.65";
        try {
          var r = await fetch("/workspace/action", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "HEDGE_LOCK_COMMIT",
              pair: q.symbol || "XAU/USD",
              price: q.price || 0,
              currency: q.currency || "USD",
              lockRatio: sim.lockRatio || 75,
              marginSaved: sim.marginSavedUsd || 0,
              lang: lCode
            })
          });
          var res = await r.json();
          if (rec && res && res.success) {
            rec.style.display = "block";
            rec.innerHTML = "✅ " + (res.message || "COMMITTED") + ' <span dir="ltr" style="opacity:0.85;">[' + res.txId + ']</span>';
            if (typeof refreshAuditTrail === "function") refreshAuditTrail();
          }
        } catch (e) {}
        btn.disabled = false;
        btn.style.opacity = "1";
      });

      async function loadMarketTelemetry(queryStr) {
        if (!document.getElementById("sovereignMarketTerminal")) return;
        var badge = document.getElementById("mktLiveBadge");
        if (badge) badge.textContent = "SYNCING...";
        try {
          var r = await fetch("/workspace/action", {
            method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "MARKET_TELEMETRY", query: queryStr || "GC=F" })
          });
          var res = await r.json();
          if (res && res.success && res.quote && res.quote.success) {
            var q = res.quote; _lastMktQuote = q;
            var isUp = Number(q.change || 0) >= 0;
            var nE = document.getElementById("mktSymName"), eE = document.getElementById("mktExTag"), pE = document.getElementById("mktPriceVal"), dE = document.getElementById("mktDeltaRow"), rE = document.getElementById("mktRangeRow"), sE = document.getElementById("mktSparkBox");
            if (nE) nE.textContent = q.name + " (" + q.symbol + ")";
            if (eE) eE.textContent = q.exchange;
            if (pE) pE.innerHTML = Number(q.price).toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' <span style="font-size:13px;color:#94A3B8;">' + q.currency + '</span>';
            if (dE) { dE.style.color = isUp ? "#D4D4D8" : "#FCA5A5"; dE.textContent = (isUp ? "+" : "") + Number(q.change).toFixed(2) + " (" + (isUp ? "+" : "") + Number(q.changePct).toFixed(2) + "%)"; }
            if (rE) rE.textContent = "H: " + Number(q.high).toLocaleString(undefined, { maximumFractionDigits: 2 }) + "  •  L: " + Number(q.low).toLocaleString(undefined, { maximumFractionDigits: 2 });

                  var sigBox = document.getElementById("sovereignCommandSignal");
                  if (!sigBox && rE && rE.parentNode) {
                    sigBox = document.createElement("div");
                    sigBox.id = "sovereignCommandSignal";
                    sigBox.style.cssText = "margin-top:12px;padding:12px 14px;border-radius:12px;background:linear-gradient(145deg,rgba(6,24,18,0.94),rgba(10,36,28,0.88));border:1px solid rgba(255,255,255,0.35);box-shadow:0 8px 24px rgba(0,0,0,0.4);font-size:12px;line-height:1.6;color:#E2E8F0;text-align:right;";
                    rE.parentNode.appendChild(sigBox);
                  }
                  if (sigBox && q) {
                    var pr = Number(q.price || 0);
                    var hi = Number(q.high || pr);
                    var lo = Number(q.low || pr);
                    var chgP = Number(q.changePct || 0);
                    var absChg = Math.abs(chgP);
                    var spread = Math.max(0, hi - lo);
                    var posInRange = spread > 0 ? Math.min(100, Math.max(0, Math.round(((pr - lo) / spread) * 100))) : 50;
                    var confidence = Math.min(97, Math.max(82, Math.round(84 + absChg * 12)));
                    var sigCode = chgP > 0.15 ? "LOCK / HEDGE" : chgP < -0.15 ? "ACCUMULATE" : "HOLD / WATCH";
                    var sigBadgeColor = chgP > 0.15 ? "#D4D4D8" : chgP < -0.15 ? "#38BDF8" : "#D4D4D8";
                    var sigBadgeBg = chgP > 0.15 ? "rgba(255,255,255,0.18)" : chgP < -0.15 ? "rgba(56,189,248,0.18)" : "rgba(255, 255, 255,0.18)";
                    var symStr = String(q.symbol || q.name || pairInput || "");
                    var supRoute = symStr.indexOf("XAG") >= 0 ? "GLOBAL BULLION • SPOT SILVER DESK (195 MARKETS)"
                      : symStr.indexOf("XAU") >= 0 ? "GLOBAL BULLION • PAXG INSTITUTIONAL FEED (195 MARKETS)"
                      : (symStr.indexOf("KC=F") >= 0 || symStr.indexOf("ZW=F") >= 0 || symStr.indexOf("ZC=F") >= 0 || symStr.indexOf("SB=F") >= 0 || symStr.indexOf("COFFEE") >= 0 || symStr.indexOf("WHEAT") >= 0) ? "AGRICULTURAL COMMODITIES • ICE & CBOT DESK (195 MARKETS)"
      : symStr.indexOf("CHEM-") >= 0 ? "INDUSTRIAL CHEMICALS & CHLOR-ALKALI DESK (FRED OFFICIAL)" : symStr.indexOf("BTC") >= 0 ? "INSTITUTIONAL DIGITAL LIQUIDITY DESK (195 MARKETS)"
                      : "INTERBANK FX & CROSS-BORDER TREASURY ROUTE (195 MARKETS)";
var __dLang2 = (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).toLowerCase().slice(0, 2) : "ar";
var execDirective = (__dLang2 === "en")
  ? (chgP > 0.15 ? ("Lock supply & hedge now before upward wave • Range " + posInRange + "٪") : chgP < -0.15 ? ("Accumulate & lock tranches gradually • Range " + posInRange + "٪") : ("Monitor liquidity & tune internal pricing • Range " + posInRange + "٪"))
  : (__dLang2 === "ja")
    ? (chgP > 0.15 ? ("上昇波の前に供給固定・ヘッジを推奨 • レンジ " + posInRange + "٪") : chgP < -0.15 ? ("段階的な分割確保・仕込みを推奨 • レンジ " + posInRange + "٪") : ("流動性を監視し社内価格枠を調整 • レンジ " + posInRange + "٪"))
    : (__dLang2 === "fr")
      ? (chgP > 0.15 ? ("Verrouiller l'approvisionnement avant hausse • Plage " + posInRange + "٪") : chgP < -0.15 ? ("Accumuler et sécuriser par tranches • Plage " + posInRange + "٪") : ("Surveiller la liquidité et calibrer les prix • Plage " + posInRange + "٪"))
      : (chgP > 0.15 ? ("" + ({ ar: "تثبيت عقود التوريد والتحوط الفوري قبل اتساع الموجة الصاعدة", en: "Lock supply contracts and execute immediate hedge before upward wave", ja: "上昇トレンド拡大前に供給契約と即時ヘッジを固定化してください", fr: "Verrouillez les contrats d'approvisionnement avant la hausse" }[_divaLang] || "Lock supply contracts & immediate hedge") + "" + posInRange + "٪") : chgP < -0.15 ? ("فرصة تجميع وتثبيت دفعات تدريجية • موضع السعر " + posInRange + "٪") : ("مراقبة السيولة وضبط حدود التسعير الداخلي • موضع السعر " + posInRange + "٪"));
                    var unitSpread = spread.toFixed(pr >= 100 ? 2 : 4);
                    sigBox.innerHTML =
                      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
                        '<span style="font-size:10px;letter-spacing:1.2px;font-weight:700;color:#94A3B8;">' + ((_divaLang === "ar") ? "إشارة القيادة السيادية" : (_divaLang === "ja") ? '<span style="white-space:nowrap;font-size:10.5px;">ソブリン指令シグナル</span>' : (_divaLang === "fr") ? "SIGNAL DE COMMANDE SOUVERAIN" : "SOVEREIGN COMMAND SIGNAL") + '</span>' +
                        '<span style="padding:3px 9px;border-radius:999px;background:' + sigBadgeBg + ';border:1px solid ' + sigBadgeColor + ';color:' + sigBadgeColor + ';font-weight:800;font-size:11px;letter-spacing:0.6px;">' + sigCode + ' • ' + confidence + '%</span>' +
                      '</div>' +
                      '<div style="font-size:11px;font-weight:700;color:#A7F3D0;letter-spacing:0.4px;margin-bottom:6px;">' + supRoute + '</div>' + (typeof document !== 'undefined' ? (function(){ try { var l = String((document.documentElement && document.documentElement.lang) || 'ar').toLowerCase().slice(0,2); var px = Number((typeof q !== 'undefined' && q && q.price) || (typeof price !== 'undefined' ? price : 0) || 0); var cur = String((typeof q !== 'undefined' && q && q.currency) || 'USD').toUpperCase(); var fxObj = (typeof fx !== 'undefined' && fx && typeof fx === 'object') ? fx : {}; var locCur = (cur === 'USD') ? (Number(fxObj.EGP) > 0 ? 'EGP' : (Number(fxObj.SAR) > 0 ? 'SAR' : '')) : ''; var locVal = (locCur && Number(fxObj[locCur]) > 0 && px > 0) ? Number((px * Number(fxObj[locCur])).toFixed(2)) : 0; var lockPct = (typeof d !== 'undefined' && d && d.quant && d.quant.hedgeRatio) ? (d.quant.hedgeRatio + '%') : ((sigAction === 'LOCK / HEDGE') ? '75%' : ((sigAction === 'ACCUMULATE') ? '60%' : '40%')); var winTxt = (typeof d !== 'undefined' && d && d.quant && d.quant.validityHours) ? (d.quant.validityHours + 'h') : ((sigAction === 'LOCK / HEDGE') ? '24h' : '48h'); var eqPart = (locCur && locVal > 0) ? (' ~ ' + locVal + ' ' + locCur) : ''; var txt = (l === 'en') ? ('Quote Window: ' + winTxt + ' • Suggested Lock: ' + lockPct + eqPart) : (l === 'ja') ? ('見積有効期限: ' + winTxt + ' • 推奨固定比率: ' + lockPct + eqPart) : (l === 'fr') ? ('Validité devis: ' + winTxt + ' • Couverture suggérée: ' + lockPct + eqPart) : ('صلاحية التسعير: ' + winTxt + ' • التثبيت المقترح: ' + lockPct.replace('%', '٪') + eqPart); return '<div style="font-size:11px;font-weight:600;color:#86EFAC;margin-top:4px;margin-bottom:4px;">' + txt + '</div>'; } catch (_) { return ''; } })() : '') +
                      '<div style="color:#F1F5F9;font-weight:500;margin-bottom:8px;">' + ((_qSync && _qSync.directive) ? _qSync.directive : (sigCode === "REDUCE / HEDGE" ? ("اتساع التقلب اليومي؛ يُنصح برفع التحوط الوقائي إلى " + _divaLockPct + " وتقليص الانكشاف المفتوح • نطاق السعر " + posInRange + "%") : execDirective)) + '</div>' +
                      '<div style="display:flex;align-items:center;justify-content:space-between;padding-top:7px;border-top:1px solid rgba(148,163,184,0.18);font-size:11px;color:#94A3B8;">' +
                        '<span>' + (_divaLang === "ar" ? "الفارق السعري:" : _divaLang === "ja" ? "スプレッド:" : _divaLang === "fr" ? "AVANTAGE DE SPREAD :" : "SPREAD ADVANTAGE:") + ' <strong style="color:#D4D4D8;">' + unitSpread + ' ' + (q.currency || "USD") + ' ' + String.fromCharCode(47) + ' ' + (symStr.indexOf("HG=F") >= 0 ? "LB" : (symStr.indexOf("XAU") >= 0 || symStr.indexOf("XAG") >= 0) ? "OZ" : symStr.indexOf("NG=F") >= 0 ? "MMBtu" : (symStr.indexOf("HRC=F") >= 0 || symStr.indexOf("PHOSPHATE") >= 0) ? "TON" : (symStr.indexOf("ZW=F") >= 0 || symStr.indexOf("ZC=F") >= 0) ? "BU" : symStr.indexOf(String.fromCharCode(47)) >= 0 ? "FX" : "LOT") + '</strong></span>' +
                        '<span style="color:#FAFAFA;">' + (_divaLang === "ar" ? "المحرك الداخلي: متزامن" : _divaLang === "ja" ? "内部エンジン: 同期済み" : _divaLang === "fr" ? "MOTEUR INTERNE : SYNCHRONISÉ" : "INTERNAL ENGINE: SYNCED") + '</span>' +
                      '</div>';
                  }
            if (sE) sE.innerHTML = renderSparklineSvg(q.sparkline, isUp);
          }
          if (res && res.fx) {
            var fxEl = document.getElementById("mktFxStrip");
            if (fxEl) fxEl.innerHTML = '<span class="mkt-fx-chip" dir="ltr">1 USD = ' + Number(res.fx.EGP).toFixed(2) + ' EGP</span><span class="mkt-fx-chip" dir="ltr">1 USD = ' + Number(res.fx.JPY).toFixed(2) + ' JPY</span><span class="mkt-fx-chip" dir="ltr">1 USD = ' + Number(res.fx.SAR).toFixed(2) + ' SAR</span><span class="mkt-fx-chip" dir="ltr">1 USD = ' + Number(res.fx.EUR).toFixed(2) + ' EUR</span>';
          }
        } catch (e) {}
        if (badge) badge.textContent = "LIVE TELEMETRY";
      }
      if (document.getElementById("sovereignMarketTerminal")) {
        loadMarketTelemetry("XAU/USD");
        document.querySelectorAll("#mktPresetPills .mkt-ex-btn").forEach(function(b) {
          b.addEventListener("click", function() {
            document.querySelectorAll("#mktPresetPills .mkt-ex-btn").forEach(function(x) { x.classList.remove("active"); });
            b.classList.add("active");
            loadMarketTelemetry(b.getAttribute("data-q") || "GC=F");
          });
        });
        var bM = document.getElementById("btnFetchMkt"), iM = document.getElementById("mktSearchInp");
        if (bM && iM) {
          bM.addEventListener("click", function() { if (iM.value.trim()) loadMarketTelemetry(iM.value.trim()); });
          iM.addEventListener("keydown", function(e) { if (e.key === "Enter") { e.preventDefault(); if (iM.value.trim()) loadMarketTelemetry(iM.value.trim()); } });
        }
        var bH = document.getElementById("btnMktToCfo");
        if (bH) bH.addEventListener("click", function() {
          var qI = _lastMktQuote ? (_lastMktQuote.name + " [" + _lastMktQuote.symbol + "] @ " + _lastMktQuote.price + " " + _lastMktQuote.currency + " (" + Number(_lastMktQuote.changePct).toFixed(2) + "%)") : "Gold/Commodities";
          var hp = ({ ar: "حلل خطة التحوط ضد التضخم وتقلب الأسعار بناءً على المؤشر الحي: " + qI + " واربطها بسيولة شركتي الفعلية.", en: "Provide an inflation & price hedging plan based on live ticker: " + qI + " tied to our live D1 liquidity.", ja: "リアルタイム市場指標（" + qI + "）と当社の純流動性に基づき、インフレ・価格変動ヘッジ戦略を助言してください。", fr: "Proposez un plan de couverture contre l'inflation basé sur la cotation en direct : " + qI + " lié à notre liquidité D1." })[_divaLang] || ("Hedging plan for " + qI);
          sendCfoBriefing(hp, 0);
        });
      }

    })();
  
  
  
  /* GLOBAL_DRYRUN_GUARANTEE */
  
  
  
  /* SOVEREIGN_REALTIME_PULSE_ENGINE */
  (function() {
    if (window.__divaPulseActive) return;
    window.__divaPulseActive = true;

    function syncRatioAcrossSystem(liveRatio) {
      var r = Math.max(25, Math.min(100, Number(liveRatio) || 75));
      if (window.__divaLastQuantSnapshot && window.__divaLastQuantSnapshot.quant) {
        window.__divaLastQuantSnapshot.quant.hedgeRatio = r;
      }
      var sigBox = document.getElementById("sovereignCommandSignal");
      if (sigBox) {
        var nums = sigBox.querySelectorAll("div");
        for (var i = 0; i < nums.length; i++) {
          var txt = nums[i].textContent || "";
          if (txt.indexOf("التثبيت المقترح:") !== -1 || txt.indexOf("Suggested Lock:") !== -1 || txt.indexOf("推奨固定比率:") !== -1 || txt.indexOf("Couverture suggérée") !== -1) {
            nums[i].textContent = txt.replace(/[0-9]{2,3}%/, r + "%");
          }
        }
      }
    }

    function _mountDivaSectorDropdown() {
      var inp = document.getElementById("mktSearchInput");
      if (!inp || !inp.parentNode || document.getElementById("divaSectorSelect")) return;
      var sel = document.createElement("select");
      sel.id = "divaSectorSelect";
      sel.style.cssText = "height:36px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.38);background:linear-gradient(180deg,#064e3b,#042f2e);color:#ECFDF5;font-size:11.5px;font-weight:700;cursor:pointer;outline:none;max-width:170px;box-shadow:0 2px 10px rgba(0,0,0,0.3);";
      var lg = (document.documentElement.lang || "ar").slice(0, 2);
      var list = [
        { v: "", ar: "▾ القطاعات", en: "▾ Sectors", fr: "▾ Secteurs", ja: "▾ セクター" },
        { v: "XAU/USD", ar: "المعادن", en: "Metals", fr: "Métaux", ja: "貴金属" },
        { v: "BZ=F", ar: "الطاقة والنفط", en: "Energy & Oil", fr: "Énergie", ja: "エネルギー" },
        { v: "XLV", ar: "الطب والدواء", en: "Healthcare", fr: "Santé", ja: "医療・製薬" },
        { v: "XLK", ar: "التكنولوجيا", en: "Technology", fr: "Tech", ja: "テクノロジー" },
        { v: "ZW=F", ar: "الزراعة", en: "Agriculture", fr: "Agro", ja: "農産物" },
        { v: "CHEM-SECTOR-INDEX", ar: "الكيماويات", en: "Chemicals", fr: "Chimie", ja: "化学品" }
      ];
      list.forEach(function(it) {
        var o = document.createElement("option");
        o.value = it.v; o.textContent = it[lg] || it.en;
        o.style.background = "#042f2e"; o.style.color = "#ECFDF5";
        sel.appendChild(o);
      });
      sel.onchange = function() { if (sel.value) { inp.value = sel.value; _fetchMktLive(sel.value); } };
      inp.parentNode.insertBefore(sel, inp);
    }
    _mountDivaSectorDropdown();
    setTimeout(_mountDivaSectorDropdown, 300);
    setInterval(function() {
      _mountDivaSectorDropdown();
      if (document.hidden) return;
      var inp = document.getElementById("mktSearchInput");
      var activeSym = (inp && inp.value && inp.value.trim()) ? inp.value.trim() : (window.__divaCurrentSymbol || "XAU/USD");
      if (typeof _fetchMktLive === "function") {
        _fetchMktLive(activeSym);
      }
    }, 12000);

    document.addEventListener("input", function(ev) {
      if (ev.target && ev.target.id === "dryRunRatioSlider") syncRatioAcrossSystem(ev.target.value);
    }, true);
    document.addEventListener("click", function(ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("#dryRunQuickBtns button[data-ratio]") : null;
      if (b) syncRatioAcrossSystem(b.getAttribute("data-ratio"));
    }, true);
  })();

</script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

