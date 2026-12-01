(async () => {
  const res = await fetch("https://diva-core.com");
  const html = await res.text();
  console.log("STATUS:", res.status, "LEN:", html.length);
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) { console.log("NO SCRIPT TAG FOUND!"); return; }
  const js = m;
  try {
    new Function(js);
    console.log("LIVE_SCRIPT_SYNTAX: 100% VALID!");
  } catch (e) {
    console.log("LIVE_SCRIPT_ERROR:", e.message);
    const lines = js.split("\n");
    lines.forEach((l, i) => {
      if (l.includes("undefined") || l.includes("SyntaxError") || l.includes("EOF") || l.includes("treasuryClient")) {
        console.log("LINE " + (i+1) + ":", l.slice(0, 120));
      }
    });
  }
})();
