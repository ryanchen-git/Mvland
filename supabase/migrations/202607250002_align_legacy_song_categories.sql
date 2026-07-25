-- The legacy site classified songs only by singer type, not language.
-- Rename the original values before importing legacy content.

alter type public.song_category rename value 'mandarin_male' to 'male';
alter type public.song_category rename value 'mandarin_female' to 'female';
alter type public.song_category rename value 'mandarin_group' to 'group';
