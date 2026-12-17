const test = require("node:test");
const assert = require("node:assert/strict");
const { encryptSecret, decryptSecret } = require("../utils/secretCrypto");

test("TOTP secret encryption round-trips and ciphertext is randomized", () => {
  const previous = process.env.TOTP_ENCRYPTION_KEY;
  process.env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  try {
    const first = encryptSecret("TESTSECRET123");
    const second = encryptSecret("TESTSECRET123");
    assert.notEqual(first, second);
    assert.equal(decryptSecret(first), "TESTSECRET123");
    const parts = first.split(":");
    parts[2] = (parts[2][0] === "A" ? "B" : "A") + parts[2].slice(1);
    assert.throws(() => decryptSecret(parts.join(":")));
  } finally {
    if (previous === undefined) delete process.env.TOTP_ENCRYPTION_KEY;
    else process.env.TOTP_ENCRYPTION_KEY = previous;
  }
});
