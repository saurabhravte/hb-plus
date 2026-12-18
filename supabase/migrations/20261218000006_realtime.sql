-- =============================================================================
-- Realtime: stream changes on these tables to signed-in clients.
-- Supabase Realtime applies each table's RLS, so a client only receives rows
-- it is allowed to select (other domains receive nothing).
-- =============================================================================

alter publication supabase_realtime add table
  public.orders,
  public.customers,
  public.products,
  public.campaigns,
  public.integrations,
  public.profiles;
