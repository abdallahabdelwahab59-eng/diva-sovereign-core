export const GLASS_CSS = `
@import url('https://googleapis.com');
:root {
  color-scheme: dark;
  --bg: #000000;
  --card: #0a0a0a;
  --card-hover: #111111;
  --border: #1f1f1f;
  --border-hover: #333333;
  --text: #ededed;
  --muted: #888888;
}
* { box-sizing: border-box; }
body {
  margin: 0; min-height: 100vh; background: var(--bg); color: var(--text);
  font-family: 'Inter', 'IBM Plex Sans Arabic', -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased; padding-bottom: 90px;
}
.v-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 18px; border-bottom: 1px solid var(--border); background: #000;
  position: sticky; top: 0; z-index: 40;
}
.v-wrap { max-width: 720px; width: calc(100% - 12px); margin: 0 auto; padding: 12px 6px; }
.v-search-row { display: flex; gap: 8px; margin-bottom: 16px; }
.v-search {
  flex: 1; background: var(--card); border: 1px solid var(--border); border-radius: 8px;
  padding: 10px 14px; color: var(--text); font-family: inherit; font-size: 14px; outline: none;
}
.v-search:focus { border-color: #555; }
.v-icon-btn {
  width: 40px; height: 40px; border-radius: 8px; background: var(--card);
  border: 1px solid var(--border); color: var(--text); display: flex; align-items: center;
  justify-content: center; cursor: pointer; font-size: 16px;
}
.v-plus-btn {
  width: 40px; height: 40px; border-radius: 8px; background: #fafafa !important; color: #09090b !important;
  border: none; font-weight: 700; font-size: 20px; cursor: pointer; display: flex;
  align-items: center; justify-content: center;
}
.v-box {
  background: var(--card); border: 1px solid var(--border); border-radius: 12px;
  overflow: hidden; margin-bottom: 24px;
}
.v-tabs {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
  padding: 6px; border-bottom: 1px solid var(--border); background: #050505;
}
.v-tab {
  padding: 8px; border-radius: 7px; border: none; background: transparent;
  color: var(--muted); font-family: inherit; font-size: 13px; font-weight: 500; cursor: pointer;
}
.v-tab.active { background: #1a1a1a; color: #fff; }
.v-row {
  padding: 18px; border-bottom: 1px solid var(--border); display: flex;
  flex-direction: column; gap: 14px; transition: background 0.15s;
}
.v-row:last-child { border-bottom: none; }
.v-row:hover { background: var(--card-hover); }
.v-row-top { display: flex; align-items: flex-start; gap: 12px; }
.v-glyph {
  width: 34px; height: 34px; border-radius: 8px; border: 1px solid var(--border);
  background: #000; display: flex; align-items: center; justify-content: center;
  color: #ededed; flex-shrink: 0;
}
.v-btn-white {
  background: #fafafa !important; color: #09090b !important; border: 1px solid #ffffff; border: none; border-radius: 7px;
  padding: 7px 16px; font-family: inherit; font-size: 13px; font-weight: 600;
  cursor: pointer; width: fit-content; transition: opacity 0.15s;
}
.v-btn-white:hover { opacity: 0.88; }
.v-btn-dark {
  background: #141414; color: #ededed; border: 1px solid var(--border);
  border-radius: 7px; padding: 7px 14px; font-family: inherit; font-size: 13px; cursor: pointer;
}
.v-pill-dock {
  position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
  background: rgba(15, 15, 15, 0.9); backdrop-filter: blur(12px);
  border: 1px solid #262626; border-radius: 999px; padding: 8px 18px;
  display: flex; align-items: center; gap: 14px; z-index: 50; font-size: 13px; color: var(--muted);
}
`;
