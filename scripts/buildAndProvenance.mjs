import fs from 'fs';
import crypto from 'crypto';
import { execSync } from 'child_process';
import { verifyEdgeBundle } from './verifyEdgeContract.mjs';

const envTarget = process.argv.length > 2 ? process.argv[2] : "sandbox";
const sha256File = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

console.log(`[1/4] Computing SHA-256 of source files...`);
const sourceHashes = {
  "server.ts": sha256File("server.ts"),
  "features/sovereignSealEdge.ts": sha256File("features/sovereignSealEdge.ts"),
  "features/universalExecutor.ts": sha256File("features/universalExecutor.ts"),
  "features/attestationV5.ts": sha256File("features/attestationV5.ts"),
  "features/trustCenterEngine.ts": sha256File("features/trustCenterEngine.ts")
};

console.log(`[2/4] Building deterministic bundle via Wrangler dry-run...`);
execSync(`npx wrangler deploy server.ts --config wrangler.toml --env="${envTarget === "production" ? "" : envTarget}" --dry-run --outdir /tmp/diva_prov_out`, { stdio: 'pipe' });
const bundleSha256 = sha256File("/tmp/diva_prov_out/server.js");
console.log("[2.5/4] Running automated edge & cross-border encryption gate...");
const securityVerification = await verifyEdgeBundle("/tmp/diva_prov_out/server.js");

const manifest = {
  provenanceStandard: "DIVA-SLSA-LEVEL-2-AUTOMATED",
  buildGeneratedAt: new Date().toISOString(),
  targetEnvironment: envTarget,
  executorSourceFile: "features/universalExecutor.ts",
  executorSourceSha256: sourceHashes["features/universalExecutor.ts"],
  attestationEngineFile: "features/attestationV5.ts",
  attestationEngineSha256: sourceHashes["features/attestationV5.ts"],
  allSourceHashes: sourceHashes,
  bundledArtifactSha256: bundleSha256,
  securityVerification
};

fs.writeFileSync("features/buildManifest.json", JSON.stringify(manifest, null, 2));
console.log(`[3/4] Automated buildManifest.json generated. Bundle SHA-256: ${bundleSha256}`);

console.log(`[4/4] Deploying to Cloudflare (${envTarget}) & capturing Version ID...`);
const deployOut = execSync(`npx wrangler deploy server.ts --config wrangler.toml --env="${envTarget === "production" ? "" : envTarget}"`, { encoding: 'utf8' });
const verMatch = deployOut.match(/Current Version ID:\s*([a-f0-9-]+)/i);
const deployedVersionId = verMatch ? verMatch[1] : "UNKNOWN";

const independentReceipt = {
  receiptType: "INDEPENDENT_OUT_OF_BAND_BUILD_PROVENANCE",
  verifiedAt: new Date().toISOString(),
  environment: envTarget,
  cloudflareDeployedVersionId: deployedVersionId,
  bundledArtifactSha256: bundleSha256,
  securityVerification,
  sourceHashes
};
fs.writeFileSync("provenance-receipt.json", JSON.stringify(independentReceipt, null, 2));
console.log("=== INDEPENDENT BUILD PROVENANCE COMPLETED ===");
console.log(JSON.stringify(independentReceipt, null, 2));
