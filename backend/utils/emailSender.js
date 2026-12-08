// utils/emailSender.js
// Our own email interface over a provider. `send(payload)` must resolve to
// `{ data, error }`, which is the shape Resend returns. Resend does not throw
// when it rejects an email, so the `error` field must be checked.

const createEmailSender =
  ({ send, from }) =>
  async (to, subject, html) => {
    let result;
    try {
      result = await send({ from, to, subject, html });
    } catch (err) {
      console.error("Email provider call failed:", err.message);
      throw new Error("Failed to send email");
    }

    if (result?.error) {
      console.error("Email provider rejected the email:", result.error.message);
      throw new Error("Failed to send email");
    }

    return result.data;
  };

module.exports = { createEmailSender };
