import assert from "node:assert/strict";
import test from "node:test";
import { getAuthFeedback, getPasswordRecoveryRedirectUrl, isPasswordRecoveryPath, passwordRecoveryCallbackPath } from "../../lib/auth/password-recovery";

test("password recovery always targets the configured canonical callback URL", () => {
  assert.equal(passwordRecoveryCallbackPath, "/auth/callback?next=%2Freset-password");
  assert.equal(getPasswordRecoveryRedirectUrl("https://jahan-school.vercel.app/"), "https://jahan-school.vercel.app/auth/callback?next=%2Freset-password");
});

test("password recovery recognizes only the reset-password callback target", () => {
  assert.equal(isPasswordRecoveryPath("/reset-password"), true);
  assert.equal(isPasswordRecoveryPath("/dashboard"), false);
});

test("password recovery feedback explains reset outcomes without exposing account details", () => {
  assert.match(getAuthFeedback("password_updated", null)?.text ?? "", /updated/i);
  assert.match(getAuthFeedback(null, "recovery_link_invalid")?.text ?? "", /invalid or has expired/i);
  assert.match(getAuthFeedback(null, "recovery_session_missing")?.text ?? "", /same browser/i);
  assert.equal(getAuthFeedback(null, "unknown"), null);
});
