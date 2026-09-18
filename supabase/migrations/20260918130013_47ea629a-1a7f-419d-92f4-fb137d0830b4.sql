REVOKE EXECUTE ON FUNCTION public.accept_invitation(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.accept_invitation(text) TO authenticated;