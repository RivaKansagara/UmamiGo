const test = require("node:test");
const assert = require("node:assert/strict");
const { detectMimeType, MAX_FILE_SIZE } = require("../utils/fileValidation");

test("upload size limit is five megabytes", () => {
  assert.equal(MAX_FILE_SIZE, 5 * 1024 * 1024);
});

test("detects PNG, JPEG, WEBP and PDF signatures", () => {
  assert.equal(detectMimeType(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), "image/png");
  assert.equal(detectMimeType(Buffer.from([0xff, 0xd8, 0xff, 0x00])), "image/jpeg");
  assert.equal(detectMimeType(Buffer.from("RIFFxxxxWEBP")), "image/webp");
  assert.equal(detectMimeType(Buffer.from("%PDF-1.7")), "application/pdf");
  assert.equal(detectMimeType(Buffer.from("not a real file")), null);
});
