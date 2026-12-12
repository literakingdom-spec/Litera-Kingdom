-- The complete text of a story, often 50 to 100 paragraphs. Run after 0002.
-- The six short passages that carry the questions stay in `passages`.
alter table stories add column if not exists full_text text not null default '';
