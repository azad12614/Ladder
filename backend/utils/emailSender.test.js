// utils/emailSender.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { createEmailSender } = require("./emailSender");

const quiet = () => {
  const original = console.error;
  console.error = () => {};
  return () => {
    console.error = original;
  };
};

test("sends the payload with from, to, subject and html", async () => {
  let sent;
  const sendEmail = createEmailSender({
    from: "Ladder <a@b.c>",
    send: async (payload) => ((sent = payload), { data: { id: "1" }, error: null }),
  });
  const data = await sendEmail("x@y.z", "Hi", "<p>Hi</p>");
  assert.deepEqual(sent, {
    from: "Ladder <a@b.c>",
    to: "x@y.z",
    subject: "Hi",
    html: "<p>Hi</p>",
  });
  assert.deepEqual(data, { id: "1" });
});

test("throws when the provider answers with an error field", async () => {
  const restore = quiet();
  try {
    const sendEmail = createEmailSender({
      from: "a",
      send: async () => ({ data: null, error: { message: "domain not verified" } }),
    });
    await assert.rejects(sendEmail("x@y.z", "s", "h"), /Failed to send email/);
  } finally {
    restore();
  }
});

test("throws when the provider call itself fails", async () => {
  const restore = quiet();
  try {
    const sendEmail = createEmailSender({
      from: "a",
      send: async () => {
        throw new Error("network down");
      },
    });
    await assert.rejects(sendEmail("x@y.z", "s", "h"), /Failed to send email/);
  } finally {
    restore();
  }
});
