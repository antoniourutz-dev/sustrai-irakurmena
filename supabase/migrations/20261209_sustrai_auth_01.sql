-- SUSTRAI AUTH-01: trusted, application-specific entitlement; no role escalation.
-- Existing verified institutional accounts are grandfathered. Future accounts
-- must be provisioned by a trusted Auth administrator with app_metadata flag.
UPDATE auth.users SET raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"sustrai_full_access":true}'::jsonb
WHERE lower(email) LIKE '%@sustrai.app' AND email_confirmed_at IS NOT NULL;

CREATE OR REPLACE FUNCTION sustrai_private.sr_auth_domain_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
 IF TG_OP = 'UPDATE' THEN
   IF lower(coalesce(OLD.email,'')) LIKE '%@sustrai.app' AND lower(coalesce(NEW.email,'')) IS DISTINCT FROM lower(OLD.email) THEN
     RAISE EXCEPTION 'Sustrai login identifier cannot be changed';
   END IF;
   IF lower(coalesce(OLD.email,'')) NOT LIKE '%@sustrai.app' AND lower(coalesce(NEW.email,'')) LIKE '%@sustrai.app' THEN
     RAISE EXCEPTION 'Create a separate authorized Sustrai account';
   END IF;
 END IF;
 IF TG_OP = 'INSERT' AND lower(coalesce(NEW.email,'')) LIKE '%@sustrai.app'
    AND (NEW.raw_app_meta_data->'sustrai_full_access') IS DISTINCT FROM 'true'::jsonb THEN
   RAISE EXCEPTION 'Sustrai institutional accounts require administrator provisioning';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION sustrai_private.sr_auth_domain_guard() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER sr_auth_domain_guard BEFORE INSERT OR UPDATE ON auth.users
FOR EACH ROW EXECUTE FUNCTION sustrai_private.sr_auth_domain_guard();

CREATE OR REPLACE FUNCTION public.sr_can_access(p_kind text, p_resource_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public AS $$
 SELECT CASE
 WHEN public.sr_is_admin() THEN true
 WHEN auth.uid() IS NULL THEN COALESCE(
   (SELECT r.guest_visible FROM public.sr_app_content_rules r
    WHERE r.kind=p_kind AND r.resource_id=p_resource_id),true)
 WHEN NOT public.sr_app_active() THEN false
 WHEN EXISTS (SELECT 1 FROM auth.users u WHERE u.id=auth.uid()
   AND lower(u.email) LIKE '%@sustrai.app' AND u.email_confirmed_at IS NOT NULL
   AND u.raw_app_meta_data->'sustrai_full_access' = 'true'::jsonb) THEN true
 ELSE COALESCE(
   (SELECT g.allowed FROM public.sr_app_grants g WHERE g.user_id=auth.uid()
    AND g.kind=p_kind AND g.resource_id=p_resource_id),
   CASE
   WHEN COALESCE((SELECT r.member_visible FROM public.sr_app_content_rules r
                  WHERE r.kind=p_kind AND r.resource_id=p_resource_id),true) = false THEN false
   WHEN EXISTS (SELECT 1 FROM public.sr_group_members m JOIN public.sr_groups gr ON gr.id=m.group_id
                WHERE m.user_id=auth.uid() AND NOT gr.archived)
    AND NOT EXISTS (SELECT 1 FROM public.sr_group_members m JOIN public.sr_groups gr ON gr.id=m.group_id
                WHERE m.user_id=auth.uid() AND NOT gr.archived
                  AND NOT EXISTS (SELECT 1 FROM public.sr_group_content c
                                  WHERE c.group_id=m.group_id AND c.kind=p_kind
                                    AND c.resource_id=p_resource_id AND c.hidden)) THEN false
   ELSE true END)
 END
$$;
REVOKE ALL ON FUNCTION public.sr_can_access(text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sr_can_access(text,uuid) TO anon,authenticated,service_role;
