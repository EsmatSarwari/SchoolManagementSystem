import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api";
import { feeApiError } from "@/lib/fees/api";
import { deleteFeeType, saveFeeType } from "@/lib/fees/data";
import { feeIdSchema, feeTypeSchema } from "@/lib/fees/schemas";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Context) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const { id } = await params;
    await saveFeeType(feeTypeSchema.parse(await request.json()), feeIdSchema.parse(id));
    return NextResponse.json({});
  } catch (cause) {
    return feeApiError(cause);
  }
}

export async function DELETE(_: NextRequest, { params }: Context) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const { id } = await params;
    await deleteFeeType(feeIdSchema.parse(id));
    return NextResponse.json({});
  } catch (cause) {
    return feeApiError(cause);
  }
}
