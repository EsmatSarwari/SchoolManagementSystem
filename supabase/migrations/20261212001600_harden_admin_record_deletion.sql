-- Retain every academic record. A school record may only be removed when it
-- has never been enrolled, assigned, or linked to a login account.
create or replace function public.delete_student_record(requested_student_id uuid)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  guardian_ids uuid[];
begin
  if not (select private.is_admin()) then
    raise exception 'Only administrators can delete student records';
  end if;

  if not exists (select 1 from public.students where id = requested_student_id) then
    raise exception 'Student record was not found';
  end if;
  if exists (select 1 from public.students where id = requested_student_id and profile_id is not null) then
    raise exception 'Students with login accounts cannot be deleted. Deactivate the record instead';
  end if;
  if exists (select 1 from public.student_enrollments where student_id = requested_student_id) then
    raise exception 'Students with enrollment history cannot be deleted. Deactivate the record instead';
  end if;
  if exists (select 1 from public.attendance_records where student_id = requested_student_id)
    or exists (select 1 from public.grade_entries where student_id = requested_student_id)
    or exists (select 1 from public.fee_records where student_id = requested_student_id) then
    raise exception 'Students with attendance, grade, or fee history cannot be deleted. Deactivate the record instead';
  end if;

  select coalesce(array_agg(parent_id), '{}'::uuid[]) into guardian_ids
  from public.parent_student_links
  where student_id = requested_student_id;

  delete from public.parent_student_links where student_id = requested_student_id;
  delete from public.students where id = requested_student_id;

  delete from public.parents
  where id = any(guardian_ids)
    and profile_id is null
    and not exists (select 1 from public.parent_student_links where parent_id = parents.id);
end;
$$;

create or replace function public.delete_teacher_record(requested_teacher_id uuid)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'Only administrators can delete teacher records';
  end if;

  if not exists (select 1 from public.teachers where id = requested_teacher_id) then
    raise exception 'Teacher record was not found';
  end if;
  if exists (select 1 from public.teachers where id = requested_teacher_id and profile_id is not null) then
    raise exception 'Teachers with login accounts cannot be deleted. Deactivate the record instead';
  end if;
  if exists (select 1 from public.teacher_assignments where teacher_id = requested_teacher_id)
    or exists (select 1 from public.timetable_entries where teacher_id = requested_teacher_id) then
    raise exception 'Teachers with assignments or timetable history cannot be deleted. Deactivate the record instead';
  end if;

  delete from public.teachers where id = requested_teacher_id;
end;
$$;

grant execute on function public.delete_student_record(uuid) to authenticated;
grant execute on function public.delete_teacher_record(uuid) to authenticated;
