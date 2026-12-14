import { NextResponse, type NextRequest } from "next/server";
import { isPasswordRecoveryPath } from "@/lib/auth/password-recovery";
import { createRouteClient } from "@/lib/supabase/route";

function safeNextPath(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));
  const recoveryPath = isPasswordRecoveryPath(next);
  const failurePath = recoveryPath ? "/forgot-password?error=recovery_link_invalid" : "/login?error=confirmation_failed";

  if (!code) {
    return NextResponse.redirect(new URL(failurePath, url.origin));
  }

  const response = NextResponse.redirect(new URL(next, url.origin));
  try {
    const supabase = createRouteClient(request, response);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error ? NextResponse.redirect(new URL(failurePath, url.origin)) : response;
  } catch {
    return NextResponse.redirect(new URL(failurePath, url.origin));
  }
}
