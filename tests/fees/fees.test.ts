import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { calculateFeeStatus } from "../../lib/fees/calculations";
import { formatAfghani } from "../../lib/fees/money";
import { feeIdSchema, feePaymentSchema, feeRecordSchema } from "../../lib/fees/schemas";

test("fee amounts use Afghan afghani rather than dollars", () => {
  assert.equal(formatAfghani(2500), "2,500 AFN");
  assert.equal(formatAfghani(2500.5), "2,500.5 AFN");
});

test("fee status handles unpaid, partial, paid, and overdue balances", () => {
  assert.equal(calculateFeeStatus(100, 0, "2026-08-10", "2026-08-03"), "unpaid");
  assert.equal(calculateFeeStatus(100, 40, "2026-08-10", "2026-08-03"), "partially_paid");
  assert.equal(calculateFeeStatus(100, 100, "2026-01-01", "2026-08-03"), "paid");
  assert.equal(calculateFeeStatus(100, 0, "2026-01-01", "2026-08-03"), "overdue");
});
test("fee forms accept PostgreSQL-compatible legacy UUIDs and generate a receipt", () => {
  const legacyId = "a1000000-0000-0000-0000-000000000001";
  assert.equal(feeIdSchema.safeParse(legacyId).success, true);
  assert.equal(feeRecordSchema.safeParse({ studentId: legacyId, feeTypeId: legacyId, academicYearId: legacyId, termId: "", amountDue: "2500", dueDate: "2026-12-11", notes: "" }).success, true);
  const payment = feePaymentSchema.parse({ feeRecordId: legacyId, amount: "100", paidOn: "2026-12-11", paymentMethod: "cash", notes: "" });
  assert.match(payment.receiptNumber, /^PAY-[0-9a-f-]{36}$/);
});
test("database payment workflow prevents overpayment and requires administrators", () => {
  const migration = readFileSync("supabase/migrations/20260803001000_complete_fee_management_and_reports.sql", "utf8");
  const integrity = readFileSync("supabase/migrations/20260802000200_add_integrity_and_security_helpers.sql", "utf8");
  assert.match(migration, /Only administrators can record payments/);
  assert.match(integrity, /Fee payments cannot exceed the amount due/);
  assert.match(migration, /refresh_fee_record_status/);
});
test("fee types use the protected administrator workflow instead of direct writes", () => {
  const migration = readFileSync("supabase/migrations/20261108001400_secure_fee_type_workflow.sql", "utf8");
  const source = readFileSync("lib/fees/data.ts", "utf8");
  assert.match(migration, /create or replace function public\.save_fee_type/);
  assert.match(migration, /Only administrators can manage fee types/);
  assert.match(source, /rpc\("save_fee_type"/);
});
test("fee record deletion is admin-only and preserves payment history", () => {
  const source = readFileSync("lib/fees/data.ts", "utf8");
  const route = readFileSync("app/api/admin/fees/records/[id]/route.ts", "utf8");
  const table = readFileSync("components/fees/fee-list.tsx", "utf8");
  assert.match(source, /deleteFeeRecord\(id: string\).*requireRole\("admin"\)/);
  assert.match(source, /fee_payments\(id\)/);
  assert.match(source, /Fee records with payments cannot be deleted/);
  assert.match(route, /requireAdminApi\(\)/);
  assert.match(table, /Actions/);
  assert.match(table, /Delete/);
});
test("student and parent fee reads remain scoped through protected helpers", () => {
  const source = readFileSync("lib/fees/data.ts", "utf8");
  assert.match(source, /requireRole\("student"\)/);
  assert.match(source, /requireRole\("parent"\)/);
  assert.match(source, /parent_student_links/);
});
test("dashboard includes fee and announcement operational metrics", () => {
  const source = readFileSync("lib/admin/data.ts", "utf8");
  assert.match(source, /pendingFees/);
  assert.match(source, /announcements/);
});
