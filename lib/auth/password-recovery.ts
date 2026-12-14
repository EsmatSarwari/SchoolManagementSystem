const recoveryPath = "/reset-password";

export const passwordRecoveryCallbackPath = `/auth/callback?next=${encodeURIComponent(recoveryPath)}`;

export function getPasswordRecoveryRedirectUrl(siteUrl: string) {
  return new URL(passwordRecoveryCallbackPath, siteUrl).toString();
}

export function isPasswordRecoveryPath(path: string) {
  return path === recoveryPath;
}

export function getAuthFeedback(message: string | null, error: string | null) {
  if (message === "password_updated") {
    return { tone: "success" as const, text: "Your password has been updated. Sign in with your new password." };
  }

  if (error === "recovery_link_invalid") {
    return { tone: "error" as const, text: "This password-reset link is invalid or has expired. Request a new link and try again." };
  }

  if (error === "recovery_session_missing") {
    return { tone: "error" as const, text: "Your password-reset session is no longer available. Request a new link and open it in the same browser." };
  }

  return null;
}
