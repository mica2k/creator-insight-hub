GRANT SELECT, INSERT, UPDATE, DELETE ON public.access_keys TO authenticated;
GRANT ALL ON public.access_keys TO service_role;
GRANT EXECUTE ON FUNCTION public.redeem_access_key(text) TO authenticated;