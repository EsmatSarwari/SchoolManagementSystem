-- The application no longer offers permanent student or teacher deletion.
-- Dropping these RPCs changes no existing school records or history.
revoke execute on function public.delete_student_record(uuid) from authenticated;
revoke execute on function public.delete_teacher_record(uuid) from authenticated;

drop function if exists public.delete_student_record(uuid);
drop function if exists public.delete_teacher_record(uuid);
