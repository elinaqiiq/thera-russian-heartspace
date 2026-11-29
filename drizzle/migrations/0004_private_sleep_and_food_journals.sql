CREATE TABLE public.sleep_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 entry_date date NOT NULL,
 duration_minutes integer NOT NULL CHECK (duration_minutes BETWEEN 0 AND 1440),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (user_id, entry_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sleep_entries TO authenticated;
GRANT ALL ON public.sleep_entries TO service_role;
ALTER TABLE public.sleep_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY sleep_select_own ON public.sleep_entries FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY sleep_insert_own ON public.sleep_entries FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY sleep_update_own ON public.sleep_entries FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY sleep_delete_own ON public.sleep_entries FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE TABLE public.food_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 entry_date date NOT NULL,
 entry_time time,
 meal text NOT NULL DEFAULT '' CHECK (char_length(meal) <= 100),
 note text NOT NULL CHECK (char_length(btrim(note)) BETWEEN 1 AND 3000),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (entry_time IS NOT NULL OR char_length(btrim(meal)) > 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.food_entries TO authenticated;
GRANT ALL ON public.food_entries TO service_role;
ALTER TABLE public.food_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY food_select_own ON public.food_entries FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY food_insert_own ON public.food_entries FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY food_update_own ON public.food_entries FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY food_delete_own ON public.food_entries FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX food_entries_owner_date_idx ON public.food_entries (user_id, entry_date DESC, created_at DESC);
