import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { academicYearSchema, assignmentSchema, termSchema, timetableSchema } from "../../lib/academics/schemas";

const ids = { year: "11111111-1111-4111-8111-111111111111", assignment: "22222222-2222-4222-8222-222222222222" };

test("academic forms reject reversed dates and timetable time ranges", () => {
  assert.equal(academicYearSchema.safeParse({ name: "2026", startsOn: "2026-12-01", endsOn: "2026-01-01", status: "planned" }).success, false);
  assert.equal(termSchema.safeParse({ academicYearId: ids.year, name: "Term 1", startsOn: "2026-08-01", endsOn: "2026-08-01", status: "planned" }).success, false);
  assert.equal(timetableSchema.safeParse({ academicYearId: ids.year, assignmentId: ids.assignment, dayOfWeek: 1, startTime: "11:00", endTime: "09:00", room: "A1" }).success, false);
});

test("academic setup accepts PostgreSQL-compatible legacy UUIDs", () => {
  assert.equal(assignmentSchema.safeParse({ teacherId: "10000000-0000-0000-0000-000000000001", subjectId: "30000000-0000-0000-0000-000000000001", sectionId: "20000000-0000-0000-0000-000000000001", academicYearId: "90000000-0000-0000-0000-000000000001" }).success, true);
});

test("academic migration protects terms, assignments, timetable conflicts, and role scope", async () => {
  const [migration, rls, helpers] = await Promise.all([
    readFile(new URL("../../supabase/migrations/20260802000700_strengthen_academics_and_timetables.sql", import.meta.url), "utf8"),
    readFile(new URL("../../supabase/migrations/20260802000300_enable_row_level_security.sql", import.meta.url), "utf8"),
    readFile(new URL("../../supabase/migrations/20260802000200_add_integrity_and_security_helpers.sql", import.meta.url), "utf8"),
  ]);
  assert.match(migration, /terms_no_overlap/);
  assert.match(migration, /subjects_active_code_unique_idx/);
  assert.match(migration, /This section already has a lesson during that time/);
  assert.match(migration, /This teacher is already scheduled during that time/);
  assert.match(migration, /This room is already scheduled during that time/);
  assert.match(migration, /Timetable entry must match its teacher assignment/);
  assert.match(rls, /teacher_assignments_read_scoped/);
  assert.match(rls, /timetable_read_scoped/);
  assert.match(rls, /can_view_section\(section_id, academic_year_id\)/);
  assert.match(helpers, /private\.has_teacher_assignment\(requested_section_id, null, requested_academic_year_id\)/);
  assert.match(helpers, /s\.profile_id = \(select auth\.uid\(\)\)/);
  assert.match(helpers, /p\.profile_id = \(select auth\.uid\(\)\)/);
});
