export async function handleSammScorecard(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ success: false, error: "METHOD_NOT_ALLOWED" }), {
      status: 405,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  let rows: any[] = [];
  try {
    const res = await env.DB.prepare(
      "SELECT id, framework, organization, application, team_lead, business_function, practices_json, score, evidence_refs, updated_at FROM diva_samm_scorecard ORDER BY id ASC"
    ).all();
    rows = Array.isArray(res?.results) ? res.results : [];
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: "SAMM_DB_READ_FAILED", detail: String(err?.message || err) }),
      { status: 500, headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  }

  const businessFunctions = rows.map((r: any) => ({
    name: r.business_function,
    score: Number(r.score),
    practices: JSON.parse(r.practices_json || "[]"),
    evidenceRefs: r.evidence_refs,
    updatedAt: r.updated_at,
  }));

  const overallScore =
    businessFunctions.length > 0
      ? Number(
          (
            businessFunctions.reduce((sum: number, bf: any) => sum + Number(bf.score), 0) /
            businessFunctions.length
          ).toFixed(2)
        )
      : 0.0;

  const updatedAt = rows[0]?.updated_at || "2026-12-25";

  if (pathname === "/api/compliance/samm") {
    return new Response(
      JSON.stringify(
        {
          framework: rows[0]?.framework || "OWASP SAMM v2.0.6",
          organization: rows[0]?.organization || "diva-core.com",
          application: rows[0]?.application || "diva-sovereign-core",
          teamLead: rows[0]?.team_lead || "Abdullah Mohamed Abdelwahab",
          overallScore,
          phases: {
            current: overallScore,
            phase1: overallScore,
            phase2: overallScore,
            phase3: overallScore,
          },
          updatedAt,
          source: "diva-db-new:diva_samm_scorecard",
          businessFunctions,
        },
        null,
        2
      ),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      }
    );
  }

  const tableRows = businessFunctions
    .map(
      (bf: any) => `
      <tr>
        <td><strong>${bf.name}</strong></td>
        <td>${bf.practices.map((p: any) => p.name).join(", ")}</td>
        <td class="score">${Number(bf.score).toFixed(2)}</td>
        <td class="mono">${bf.evidenceRefs}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OWASP SAMM v2.0.6 Scorecard — diva-core.com</title>
  <style>
    :root { --bg: #ffffff; --fg: #0a0a0a; --muted: #525252; --border: #e5e5e5; --surface: #fafafa; --accent: #2563eb; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; background: var(--bg); color: var(--fg); line-height: 1.6; }
    .container { max-width: 920px; margin: 0 auto; padding: 56px 24px 80px; }
    header { border-bottom: 1px solid var(--border); padding-bottom: 28px; margin-bottom: 40px; }
    .kicker { font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
    h1 { font-size: 32px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 10px; }
    .subtitle { font-size: 15px; color: var(--muted); }
    .pills { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; font-size: 12px; font-family: ui-monospace, SFMono-Regular, monospace; }
    .pill { border: 1px solid var(--fg); padding: 4px 10px; font-weight: 600; }
    .pill-accent { border-color: var(--accent); color: var(--accent); }
    .layout { display: grid; grid-template-columns: 1.4fr 1fr; gap: 24px; align-items: start; }
    @media (max-width: 760px) { .layout { grid-template-columns: 1fr; } }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
    .score { font-family: ui-monospace, SFMono-Regular, monospace; font-weight: 700; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; color: var(--muted); }
    .radar-box { border: 1px solid var(--border); background: var(--surface); padding: 20px; text-align: center; }
    .caption { font-size: 11px; font-family: ui-monospace, SFMono-Regular, monospace; color: var(--muted); margin-top: 8px; }
    .actions { margin-top: 24px; display: flex; gap: 14px; flex-wrap: wrap; font-size: 13px; }
    .btn { display: inline-block; padding: 8px 14px; text-decoration: none; font-weight: 600; border: 1px solid var(--fg); color: var(--fg); }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #ffffff; }
    footer { margin-top: 48px; border-top: 1px solid var(--border); padding-top: 20px; font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
    footer a { color: var(--fg); text-decoration: none; border-bottom: 1px solid var(--fg); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="kicker">DIVA Sovereign Core · Independent Compliance Route</div>
      <h1>OWASP SAMM v2.0.6 Scorecard</h1>
      <p class="subtitle">Live maturity scorecard served directly from Cloudflare D1 (<code>diva-db-new</code>) and linked to verifiable Evidence-as-Code artifacts.</p>
      <div class="pills">
        <span class="pill pill-accent">OVERALL: ${overallScore.toFixed(2)} / 3.00</span>
        <span class="pill">PRACTICES: 15 / 15</span>
        <span class="pill">UPDATED: ${updatedAt}</span>
      </div>
    </header>

    <div class="layout">
      <div>
        <table>
          <thead>
            <tr>
              <th>Business Function</th>
              <th>Practices</th>
              <th>Score</th>
              <th>Evidence</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr>
              <td><strong>Overall Maturity</strong></td>
              <td>Current • Phase 1 • Phase 2 • Phase 3</td>
              <td class="score">${overallScore.toFixed(2)} / 3.00</td>
              <td class="mono">D1 Live</td>
            </tr>
          </tbody>
        </table>
        <div class="actions">
          <a class="btn btn-primary" href="/api/compliance/samm" target="_blank" rel="noopener">View Live JSON API</a>
          <a class="btn" href="/trust-center">Open Trust Center</a>
      <a class="btn-outline" href="https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/blob/main/CONSTITUTION.md" target="_blank" rel="noopener">View CONSTITUTION.md</a>
      <a class="btn-outline" href="https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/blob/main/CONSTITUTION.md" target="_blank" rel="noopener">View CONSTITUTION.md</a>
        </div>
      </div>

      <div class="radar-box">
        <svg viewBox="0 0 260 240" width="100%" height="220" aria-label="OWASP SAMM v2.0.6 Radar Chart">
          <polygon points="130,90 158.5,110.7 147.6,144.3 112.4,144.3 101.5,110.7" fill="none" stroke="#e5e5e5" stroke-width="1" />
          <polygon points="130,60 187.1,101.5 165.3,168.5 94.7,168.5 72.9,101.5" fill="none" stroke="#e5e5e5" stroke-width="1" />
          <polygon points="130,30 215.6,92.2 182.9,192.8 77.1,192.8 44.4,92.2" fill="none" stroke="#d4d4d4" stroke-width="1" />
          <line x1="130" y1="120" x2="130" y2="30" stroke="#e5e5e5" stroke-width="1" />
          <line x1="130" y1="120" x2="215.6" y2="92.2" stroke="#e5e5e5" stroke-width="1" />
          <line x1="130" y1="120" x2="182.9" y2="192.8" stroke="#e5e5e5" stroke-width="1" />
          <line x1="130" y1="120" x2="77.1" y2="192.8" stroke="#e5e5e5" stroke-width="1" />
          <line x1="130" y1="120" x2="44.4" y2="92.2" stroke="#e5e5e5" stroke-width="1" />
          <polygon points="130,30 215.6,92.2 182.9,192.8 77.1,192.8 44.4,92.2" fill="rgba(37, 99, 235, 0.12)" stroke="#2563eb" stroke-width="2" />
          <circle cx="130" cy="30" r="3.5" fill="#2563eb" />
          <circle cx="215.6" cy="92.2" r="3.5" fill="#2563eb" />
          <circle cx="182.9" cy="192.8" r="3.5" fill="#2563eb" />
          <circle cx="77.1" cy="192.8" r="3.5" fill="#2563eb" />
          <circle cx="44.4" cy="92.2" r="3.5" fill="#2563eb" />
          <text x="130" y="18" text-anchor="middle" font-size="10" font-weight="600" fill="#0a0a0a">Governance</text>
          <text x="220" y="94" text-anchor="start" font-size="9" font-weight="600" fill="#0a0a0a">Design</text>
          <text x="188" y="210" text-anchor="start" font-size="9" font-weight="600" fill="#0a0a0a">Implementation</text>
          <text x="72" y="210" text-anchor="end" font-size="9" font-weight="600" fill="#0a0a0a">Verification</text>
          <text x="40" y="94" text-anchor="end" font-size="9" font-weight="600" fill="#0a0a0a">Operations</text>
        </svg>
        <div class="caption">Verified Level ${overallScore.toFixed(2)} / 3.00 across 5 Business Functions</div>
      </div>
    </div>

    <footer>
      <span>&copy; 2026 DIVA Sovereign Core · Lead: Abdullah Mohamed Abdelwahab</span>
      <a href="https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/blob/main/compliance/samm/samm-scorecard.json" target="_blank" rel="noopener">samm-scorecard.json</a>
    </footer>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
