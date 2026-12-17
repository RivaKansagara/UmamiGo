const test = require("node:test");
const assert = require("node:assert/strict");
const { generateTOTP, verifyTOTP, generateBase32Secret } = require("../utils/totp");

test("TOTP matches the RFC 6238 SHA-1 six digit test vector", () => {
  // RFC 4226/6238 test secret "12345678901234567890" in Base32.
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(generateTOTP(secret, 59_000), "287082");
});

test("TOTP verification accepts current code and rejects invalid input", () => {
  const secret = generateBase32Secret();
  const now = 1_700_000_000_000;
  const code = generateTOTP(secret, now);
  assert.equal(verifyTOTP(code, secret, now), true);
  assert.equal(verifyTOTP("123", secret, now), false);
  const wrongCode = code === "000000" ? "000001" : "000000";
  assert.equal(verifyTOTP(wrongCode, secret, now), false);
});

test("Base32 secrets are generated using valid alphabet", () => {
  const secret = generateBase32Secret();
  assert.match(secret, /^[A-Z2-7]+$/);
});
