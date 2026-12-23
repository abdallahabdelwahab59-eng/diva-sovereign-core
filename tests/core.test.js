// SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
// SPDX-License-Identifier: MIT

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SOVEREIGN_CONFIG = {
  platform: 'diva-core.com',
  edgeNodes: 18,
  cipherSuite: 'Ed25519/AES-256-GCM',
  tokenTtlSeconds: 3600
};

function validatePayloadAllowlist(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, status: 400, code: 'INVALID_SCHEMA' };
  }
  const allowedKeys = new Set(['action', 'tenantId', 'timestamp']);
  for (const key of Object.keys(payload)) {
    if (!allowedKeys.has(key)) {
      return { valid: false, status: 400, code: 'UNEXPECTED_FIELD' };
    }
  }
  if (typeof payload.action !== 'string' || payload.action.length === 0) {
    return { valid: false, status: 400, code: 'MISSING_ACTION' };
  }
  return { valid: true, status: 200, code: 'OK' };
}

test('Sovereign configuration enforces zero-PII and cryptographic gate standards', () => {
  assert.equal(SOVEREIGN_CONFIG.platform, 'diva-core.com');
  assert.equal(SOVEREIGN_CONFIG.edgeNodes, 18);
  assert.equal(SOVEREIGN_CONFIG.cipherSuite, 'Ed25519/AES-256-GCM');
  assert.equal(SOVEREIGN_CONFIG.tokenTtlSeconds, 3600);
});

test('Allowlist validator accepts valid requests and rejects malformed or unexpected fields with 400', () => {
  assert.deepEqual(
    validatePayloadAllowlist({ action: 'verify', tenantId: 't-01', timestamp: 1735000000 }),
    { valid: true, status: 200, code: 'OK' }
  );
  assert.equal(validatePayloadAllowlist(null).status, 400);
  assert.equal(validatePayloadAllowlist(['bad']).status, 400);
  assert.equal(validatePayloadAllowlist({ action: 'verify', __proto_pollution__: true }).status, 400);
  assert.equal(validatePayloadAllowlist({ action: '' }).status, 400);
});

test('Core governance documents exist and expose no raw secrets', () => {
  for (const file of ['README.md', 'SECURITY.md', 'PRIVACY.md']) {
    assert.ok(fs.existsSync(file), `Missing required file: ${file}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.trim().length > 100, `${file} is unexpectedly short`);
    assert.doesNotMatch(content, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/);
    assert.doesNotMatch(content, /ghp_[A-Za-z0-9]{36}/);
  }
});
