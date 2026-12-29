import fs from "node:fs";
import path from "node:path";

const APPROVED_DEPENDENCIES = new Set([
  "react",
  "react-dom",
  "@types/react",
  "@types/react-dom",
  "@vitejs/plugin-react",
  "esbuild",
  "vite",
  "vitest"
]);

const pkgPath = path.resolve(process.cwd(), "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

const allDeps = {
  ...(pkg.dependencies || {}),
  ...(pkg.devDependencies || {})
};

const unauthorized = Object.keys(allDeps).filter(
  (name) => !APPROVED_DEPENDENCIES.has(name)
);

if (unauthorized.length > 0) {
  console.error(
    `[SECURITY_GATE_BLOCKED] Unauthorized dependencies detected: ${unauthorized.join(", ")}`
  );
  process.exit(1);
}

console.log(
  `[SECURITY_GATE_PASSED] All ${Object.keys(allDeps).length} dependencies are strictly allowlisted.`
);
