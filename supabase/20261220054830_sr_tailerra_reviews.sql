-- Extend Sustrai's existing group roster. Each submission is a snapshot.
create table public.sr_tailerra (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 student_label text not null,
 group_id uuid not null, teacher_id uuid not null,
 parent_id uuid unique references public.sr_tailerra(id) on delete cascade,
 title text not null check(length(btrim(title)) between 1 and 150),
 prompt text not null default '' check(length(prompt)<=6000),
 body text not null check(length(btrim(body)) between 1 and 24000),
 signature text not null default '' check(length(signature)<=160),
 status text not null default 'bidalita' check(status in ('bidalita','zuzentzen','itzulita')),
 marks jsonb not null default '[]'::jsonb,
 teacher_note text not null default '' check(length(teacher_note)<=2500),
 created_at timestamptz not null default now(), returned_at timestamptz
);
create index sr_tailerra_mine on public.sr_tailerra(owner_id,created_at desc);
create index sr_tailerra_inbox on public.sr_tailerra(teacher_id,group_id,created_at desc);
alter table public.sr_tailerra enable row level security;
revoke all on public.sr_tailerra from public, anon, authenticated;
grant select,insert(group_id,parent_id,title,prompt,body,signature),
 update(status,marks,teacher_note) on public.sr_tailerra to authenticated;
create policy tailerra_submit on public.sr_tailerra for insert to authenticated
 with check(owner_id=(select auth.uid()) and (select public.sr_app_active()));
create policy tailerra_read on public.sr_tailerra for select to authenticated using (
 (select public.sr_app_active()) and
 (owner_id=(select auth.uid()) or (
 teacher_id=(select auth.uid()) and (select public.sr_is_teacher()) and
 exists(select 1 from public.sr_groups g join public.sr_group_members m on m.group_id=g.id
 where g.id=sr_tailerra.group_id and g.teacher_id=(select auth.uid()) and not g.archived and m.user_id=sr_tailerra.owner_id))));
create policy tailerra_review on public.sr_tailerra for update to authenticated using (
 teacher_id=(select auth.uid()) and status<>'itzulita' and (select public.sr_is_teacher()) and
 exists(select 1 from public.sr_groups g join public.sr_group_members m on m.group_id=g.id
 where g.id=sr_tailerra.group_id and g.teacher_id=(select auth.uid()) and not g.archived and m.user_id=sr_tailerra.owner_id))
 with check(teacher_id=(select auth.uid()) and (select public.sr_is_teacher()));

-- Group membership must not publish the student's drafts.
create policy sr_draft_privacy on public.sr_app_state as restrictive for select to authenticated
 using (user_id=(select auth.uid()) or (select public.sr_is_admin()) or
 storage_key !~ '^sustrai-(tailerra-|writer-|outline-|glossary:writing:)');

create function sustrai_private.guard_tailerra() returns trigger
 language plpgsql security definer set search_path='' as $$
declare m jsonb; pos integer:=0; a integer; b integer;
begin
 if tg_op='INSERT' then
   select g.teacher_id,coalesce(nullif(p.display_name,''),'Ikaslea')
    into new.teacher_id,new.student_label
    from public.sr_groups g join public.sr_group_members gm on gm.group_id=g.id
    join public.sr_app_profiles p on p.user_id=gm.user_id
    join sustrai_private.sr_app_teachers t on t.user_id=g.teacher_id
    join public.sr_app_profiles tp on tp.user_id=t.user_id
    where g.id=new.group_id and gm.user_id=auth.uid() and g.teacher_id<>auth.uid()
    and not g.archived and p.active and tp.active;
   if not found or new.owner_id is distinct from auth.uid() then raise exception 'invalid_group'; end if;
   if new.parent_id is not null and not exists(
    select 1 from public.sr_tailerra prev where prev.id=new.parent_id and prev.owner_id=new.owner_id
     and prev.group_id=new.group_id and prev.teacher_id=new.teacher_id and prev.status='itzulita'
     and btrim(prev.body)<>btrim(new.body) and prev.prompt=new.prompt)
     then raise exception 'invalid_revision'; end if;
   return new;
 end if;
 if old.teacher_id is distinct from auth.uid() or old.status='itzulita' then raise exception 'locked'; end if;
 if new.status='zuzentzen' and old.status='bidalita' and new.marks='[]'::jsonb and new.teacher_note=''
   then return new; end if;
 if new.status<>'itzulita' or jsonb_typeof(new.marks)<>'array' or jsonb_array_length(new.marks)>100
    or (new.marks='[]'::jsonb and btrim(new.teacher_note)='') or octet_length(new.marks::text)>90000
    then raise exception 'invalid_review'; end if;
 for m in select * from jsonb_array_elements(new.marks) loop
   a:=(m->>'start')::integer; b:=(m->>'end')::integer;
   if (jsonb_typeof(m)='object' and jsonb_typeof(m->'start')='number' and jsonb_typeof(m->'end')='number'
    and a>=pos and b>a and b<=char_length(old.body) and b-a<=500
    and m->>'quote'=substr(old.body,a+1,b-a)
    and m->>'code' in ('AD-LAG','DEK','LOK','ORT','LEX','SIN','KOH','ERREG','PUNT','KALK')
    and jsonb_typeof(m->'correction')='string' and length(btrim(m->>'correction')) between 1 and 500
    and jsonb_typeof(m->'note')='string' and length(m->>'note')<=1000) is not true
    then raise exception 'invalid_annotation'; end if;
   pos:=b;
 end loop;
 new.returned_at:=now();
 return new;
end $$;
revoke execute on function sustrai_private.guard_tailerra() from public,anon,authenticated;
create trigger validate_tailerra before insert or update on public.sr_tailerra
 for each row execute function sustrai_private.guard_tailerra();
notify pgrst,'reload schema';
