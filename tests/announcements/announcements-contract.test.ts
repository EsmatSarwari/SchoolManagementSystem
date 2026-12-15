import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { announcementSchema } from "../../lib/announcements/schemas";

const id = "11111111-1111-4111-8111-111111111111";
const legacyPostgresId = "c1000000-0000-0000-0000-000000000001";
test("announcement input requires valid targets and publication dates", () => {
  assert.equal(announcementSchema.safeParse({ title: "Update", body: "Body", status: "published", target: "section", targetIds: [], publishedOn: "", expiresOn: "" }).success, false);
  assert.equal(announcementSchema.safeParse({ title: "Update", body: "Body", status: "published", target: "section", targetIds: [id], publishedOn: "2026-09-02", expiresOn: "2026-09-01" }).success, false);
});
test("announcement input accepts database-compatible class IDs and validates role targets", () => {
  assert.equal(announcementSchema.safeParse({ title: "Class update", body: "Body", status: "published", target: "class", targetIds: [legacyPostgresId], publishedOn: "2026-09-02", expiresOn: "" }).success, true);
  assert.equal(announcementSchema.safeParse({ title: "Role update", body: "Body", status: "draft", target: "role", targetIds: ["parent", "student"], publishedOn: "", expiresOn: "" }).success, true);
  assert.equal(announcementSchema.safeParse({ title: "Bad role", body: "Body", status: "draft", target: "role", targetIds: [legacyPostgresId], publishedOn: "", expiresOn: "" }).success, false);
});
test("announcement migration scopes teachers and hides unpublished or expired updates", async () => {
  const [migration, helpers] = await Promise.all([readFile(new URL("../../supabase/migrations/20260803000900_secure_announcements_and_portals.sql", import.meta.url), "utf8"), readFile(new URL("../../supabase/migrations/20260802000200_add_integrity_and_security_helpers.sql", import.meta.url), "utf8")]);
  assert.match(migration, /Teachers may target only one or more assigned sections/);
  assert.match(migration, /private\.has_teacher_assignment\(section_id, null, null\)/);
  assert.match(migration, /announcement_academic_year_audiences/);
  assert.match(migration, /a\.status = 'published'/);
  assert.match(migration, /a\.expires_at is null or a\.expires_at > timezone/);
  assert.match(helpers, /p\.profile_id = \(select auth\.uid\(\)\)/);
});
test("email delivery remains optional and non-blocking", async () => { const email = await readFile(new URL("../../lib/announcements/email.ts", import.meta.url), "utf8"); assert.match(email, /RESEND_API_KEY/); assert.match(email, /reason: "disabled"/); assert.match(email, /attempted: false/); });
test("announcement deletion preserves Create/Edit and has an authorized missing-RPC fallback", async () => {
  const [migration, route, management, data] = await Promise.all([
    readFile(new URL("../../supabase/migrations/20261214001800_add_announcement_deletion.sql", import.meta.url), "utf8"),
    readFile(new URL("../../app/api/announcements/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../../components/announcements/announcement-management.tsx", import.meta.url), "utf8"),
    readFile(new URL("../../lib/announcements/data.ts", import.meta.url), "utf8"),
  ]);
  assert.match(migration, /private\.can_manage_announcement\(requested_announcement_id\)/);
  assert.match(migration, /delete from public\.announcements/);
  assert.match(migration, /grant execute on function public\.delete_announcement\(uuid\) to authenticated/);
  assert.match(route, /export async function DELETE/);
  assert.match(route, /revalidatePath\(path\)/);
  assert.match(management, /Delete announcement/);
  assert.match(management, /permanently deletes the announcement/);
  assert.match(management, /<Trash2 className="size-4" \/>Delete/);
  assert.match(management, /Create announcement/);
  assert.match(management, />Edit</);
  assert.match(data, /rpcError\.code !== "PGRST202"/);
  assert.match(data, /createAdminClient\(\)/);
  assert.match(data, /announcement\.author_id !== profile\.id/);
});
