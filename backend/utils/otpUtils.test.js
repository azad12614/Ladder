// utils/otpUtils.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { generateOTP, storeOTP, verifyOTP } = require("./otpUtils");

test("generateOTP returns 6 digits", () => {
  for (let i = 0; i < 50; i++) assert.match(generateOTP(), /^\d{6}$/);
});

test("verifyOTP accepts the right code once, then rejects reuse", () => {
  storeOTP("a@x.com", "123456");
  assert.equal(verifyOTP("a@x.com", "123456"), true);
  assert.equal(verifyOTP("a@x.com", "123456"), false);
});

test("verifyOTP rejects a wrong code, an unknown email and a missing code", () => {
  storeOTP("b@x.com", "111111");
  assert.equal(verifyOTP("b@x.com", "222222"), false);
  assert.equal(verifyOTP("nobody@x.com", "111111"), false);
  assert.equal(verifyOTP("b@x.com", undefined), false);
});
