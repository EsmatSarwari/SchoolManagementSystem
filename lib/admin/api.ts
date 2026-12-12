import "server-only";

import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentProfile } from "@/lib/auth/profile";
import { logError } from "@/lib/error-logger";

export async function requireAdminApi() {
  const profile = await getCurrentProfile();
  if (!profile || profile.status !== "active") return NextResponse.json({ error: "Authentication is required." }, { status: 401 });
  if (profile.role !== "admin") return NextResponse.json({ error: "Only administrators can manage school records." }, { status: 403 });
  return null;
}

export function apiError(error: unknown) {
  logError(error, { operation: "admin-api" });
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0]?.message ?? "Check the form and try again." }, { status: 400 });
  }
  if (error instanceof Error && error.name === "AcademicError") {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (error instanceof Error && error.name === "AdminRecordError") {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ error: "The request could not be completed." }, { status: 400 });
}
