-- SUSTRAI AUTH-02: institutional learners can use active exercise releases.
CREATE OR REPLACE FUNCTION smx_private.sr_institutional_learner()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT EXISTS (
   SELECT 1 FROM auth.users u JOIN public.sr_app_profiles p ON p.user_id=u.id
   WHERE u.id=(SELECT auth.uid()) AND p.active AND u.email_confirmed_at IS NOT NULL
   AND lower(u.email) LIKE '%@sustrai.app'
   AND u.raw_app_meta_data->'sustrai_full_access'='true'::jsonb
 )
$$;
REVOKE ALL ON FUNCTION smx_private.sr_institutional_learner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION smx_private.sr_institutional_learner() TO authenticated, service_role;
CREATE POLICY smx_aditzak_pilot_releases_institutional_read
ON public.smx_aditzak_pilot_releases FOR SELECT TO authenticated
USING (active AND phase='testing' AND (SELECT smx_private.sr_institutional_learner()));
CREATE OR REPLACE FUNCTION public.smx_aditzak_pilot_access(p_version uuid)
RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $$
 SELECT (SELECT auth.uid()) IS NOT NULL
  AND EXISTS(SELECT 1 FROM public.smx_aditzak_pilot_releases r
    WHERE r.activity_version_id=p_version AND r.active AND r.phase='testing')
  AND ((SELECT public.sr_is_admin())
    OR (SELECT smx_private.sr_institutional_learner())
    OR EXISTS(SELECT 1 FROM public.smx_aditzak_pilot_members m
      JOIN public.sr_app_profiles p ON p.user_id=m.user_id
      WHERE m.user_id=(SELECT auth.uid()) AND m.enabled AND p.active))
$$;
