import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api";
import { feeApiError } from "@/lib/fees/api";
import { deleteFeeRecord } from "@/lib/fees/data";
import { feeIdSchema } from "@/lib/fees/schemas";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_: NextRequest, { params }: Context) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const { id } = await params;
    await deleteFeeRecord(feeIdSchema.parse(id));
    return NextResponse.json({});
  } catch (cause) {
    return feeApiError(cause);
  }
}
