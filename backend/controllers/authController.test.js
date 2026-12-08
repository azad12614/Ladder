// controllers/authController.test.js
process.env.RESEND_API_KEY ??= "test-key"; // the email client needs a key at load time, nothing is sent
const test = require("node:test");
const assert = require("node:assert/strict");
const { storeOTP } = require("../utils/otpUtils");
const Admin = require("../models/Admin");
const { updatePassword } = require("./authController");

const fakeRes = () => {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (body) => ((res.body = body), res);
  return res;
};

test("updatePassword refuses a reset with no OTP and never touches the database", async () => {
  let dbCalls = 0;
  const original = Admin.findOne;
  Admin.findOne = async () => (dbCalls++, null);
  try {
    const res = fakeRes();
    await updatePassword({ body: { email: "a@x.com", newPassword: "new-pass-123" } }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(dbCalls, 0);
  } finally {
    Admin.findOne = original;
  }
});

test("updatePassword refuses a wrong OTP", async () => {
  storeOTP("b@x.com", "123456");
  const res = fakeRes();
  await updatePassword(
    { body: { email: "b@x.com", otp: "000000", newPassword: "new-pass-123" } },
    res
  );
  assert.equal(res.statusCode, 400);
});
