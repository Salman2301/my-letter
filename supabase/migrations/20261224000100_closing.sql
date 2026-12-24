alter table public.letters
	add column closing text check (closing is null or char_length(closing) <= 40);
