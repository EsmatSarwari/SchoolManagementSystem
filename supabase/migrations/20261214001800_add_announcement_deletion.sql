-- Permanently remove an announcement only when the caller is authorized to manage it.
-- Audience rows are removed by the existing foreign-key cascade.
create or replace function public.delete_announcement(requested_announcement_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if not (select private.can_manage_announcement(requested_announcement_id)) then
    raise exception 'You cannot delete this announcement';
  end if;

  delete from public.announcements
  where id = requested_announcement_id;

  if not found then
    raise exception 'Announcement was not found';
  end if;
end;
$$;

grant execute on function public.delete_announcement(uuid) to authenticated;
