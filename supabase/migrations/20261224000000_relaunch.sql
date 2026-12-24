-- my-letter relaunch schema.
-- All access goes through the SvelteKit server with the secret key.
-- RLS is enabled with no policies, so the public (anon/publishable) key can read or write nothing.

create table public.letters (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique check (slug ~ '^[A-Za-z0-9]{12,24}$'),
	edit_token_hash text not null,
	recipient text not null check (char_length(recipient) between 1 and 60),
	sender text check (sender is null or char_length(sender) <= 60),
	occasion text not null check (char_length(occasion) <= 24),
	paper text not null check (char_length(paper) <= 24),
	script text not null default 'serif' check (script in ('serif', 'hand')),
	body text not null check (char_length(body) between 1 and 8000),
	passcode_hash text,
	expires_at timestamptz,
	hidden boolean not null default false,
	views integer not null default 0,
	first_opened_at timestamptz,
	creator_key text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

alter table public.letters enable row level security;

create table public.reports (
	id bigint generated always as identity primary key,
	letter_id uuid not null references public.letters (id) on delete cascade,
	reason text not null check (char_length(reason) <= 40),
	details text check (details is null or char_length(details) <= 1000),
	reporter_key text not null,
	created_at timestamptz not null default now(),
	unique (letter_id, reporter_key)
);

create index reports_letter_id_idx on public.reports (letter_id);
alter table public.reports enable row level security;

-- Fixed-window-ish rate limiting: one row per hit, pruned as we go.
create table public.rate_hits (
	id bigint generated always as identity primary key,
	bucket text not null,
	created_at timestamptz not null default now()
);

create index rate_hits_bucket_created_idx on public.rate_hits (bucket, created_at);
alter table public.rate_hits enable row level security;

-- Records a hit and returns true if the caller is still under the limit.
create or replace function public.rate_limit(p_bucket text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
	hits integer;
begin
	delete from rate_hits where created_at < now() - interval '1 day';
	select count(*) into hits
	from rate_hits
	where bucket = p_bucket and created_at > now() - make_interval(secs => p_window_seconds);
	if hits >= p_max then
		return false;
	end if;
	insert into rate_hits (bucket) values (p_bucket);
	return true;
end;
$$;

-- Counts a view; stamps the first open.
create or replace function public.record_view(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
	update letters
	set views = views + 1,
		first_opened_at = coalesce(first_opened_at, now())
	where id = p_id;
$$;

-- Files a report and auto-hides a letter once three different people report it.
create or replace function public.file_report(p_id uuid, p_reason text, p_details text, p_reporter text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
	insert into reports (letter_id, reason, details, reporter_key)
	values (p_id, p_reason, p_details, p_reporter)
	on conflict (letter_id, reporter_key) do nothing;

	update letters set hidden = true
	where id = p_id and (select count(*) from reports where letter_id = p_id) >= 3;
end;
$$;

revoke all on function public.rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.record_view(uuid) from public, anon, authenticated;
revoke all on function public.file_report(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.rate_limit(text, integer, integer) to service_role;
grant execute on function public.record_view(uuid) to service_role;
grant execute on function public.file_report(uuid, text, text, text) to service_role;
