-- Grant API access to Supabase roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.chapters TO anon, authenticated;
GRANT ALL ON public.chapters TO authenticated;

GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT ALL ON public.profiles TO authenticated;

GRANT SELECT ON public.kits TO anon, authenticated;
GRANT ALL ON public.kits TO authenticated;

GRANT SELECT ON public.loans TO anon, authenticated;
GRANT ALL ON public.loans TO authenticated;

GRANT SELECT ON public.audit_log TO anon, authenticated;
GRANT INSERT ON public.audit_log TO authenticated;
