# Apply the record-deletion database migration

The Delete buttons require both forward-only migrations below, in this exact order:

1. `supabase/migrations/20261211001500_add_admin_record_deletion.sql`
2. `supabase/migrations/20261212001600_harden_admin_record_deletion.sql`

Migration 015 introduces the administrator-only deletion functions. Migration 016 replaces them with the final safe policy: a student with any enrollment, attendance, result, fee, payment, or login history cannot be permanently deleted; a teacher with an account, assignment, or timetable history cannot be permanently deleted.

## Preferred method: Supabase CLI

From the repository root, authenticate and link the production project, then run:

```text
supabase link --project-ref asdrifheurhejkhwzecu
supabase db push
supabase migration list
```

Do not use `db reset` against production. `db push` applies only missing forward migrations.

## Dashboard method

If the CLI is unavailable, open the production project’s **SQL Editor** in Supabase. Paste and run the entire contents of migration 015, then paste and run the entire contents of migration 016. Do not edit either file and do not run migration 016 first.

## Verify after applying

Run this read-only query in the SQL Editor. It must return both rows with `can_execute = true`.

```sql
select
  routine_name,
  has_function_privilege(
    'authenticated',
    format('public.%I(uuid)', routine_name),
    'execute'
  ) as can_execute
from information_schema.routines
where routine_schema = 'public'
  and routine_name in ('delete_student_record', 'delete_teacher_record')
order by routine_name;
```

Then confirm that both migrations appear in the Supabase migration history. Finally, sign in as an administrator and delete only a newly created, un-enrolled student and a newly created teacher with no login account or assignment. The Delete action must reject any record with protected history and must not remove existing academic or financial data.
