-- =============================================================================
-- Live updates. Supabase Realtime streams changes to the tables in this
-- publication, and applies RLS to every event: users only receive their own
-- rows, admins receive everyone's.
-- =============================================================================

alter publication supabase_realtime add table public.profiles, public.sign_in_events;
