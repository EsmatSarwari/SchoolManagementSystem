import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AdminRecordError } from "../../lib/admin/data";

test("admin record errors retain their safe public identity", () => {
  const error = new AdminRecordError("Student record was not found");
  assert.equal(error.name, "AdminRecordError");
});

test("record deletion is an admin-only protected workflow", async () => {
  const [migration, hardeningMigration, studentRoute, teacherRoute] = await Promise.all([
    readFile(new URL("../../supabase/migrations/20261211001500_add_admin_record_deletion.sql", import.meta.url), "utf8"),
    readFile(new URL("../../supabase/migrations/20261212001600_harden_admin_record_deletion.sql", import.meta.url), "utf8"),
    readFile(new URL("../../app/api/admin/students/[id]/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../../app/api/admin/teachers/[id]/route.ts", import.meta.url), "utf8"),
  ]);

  assert.match(migration, /delete_student_record/);
  assert.match(migration, /delete_teacher_record/);
  assert.match(migration, /private\.is_admin\(\)/);
  assert.match(hardeningMigration, /student_enrollments/);
  assert.match(migration, /attendance, grade, or fee history/);
  assert.match(migration, /assignments or timetable history/);
  assert.match(studentRoute, /export async function DELETE/);
  assert.match(teacherRoute, /export async function DELETE/);
});
