CREATE SCHEMA IF NOT EXISTS private;
CREATE TABLE private.auth_policy (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  allowed_email_domain text NOT NULL CHECK (allowed_email_domain <> '')
);
REVOKE ALL ON private.auth_policy FROM PUBLIC, anon, authenticated;
CREATE FUNCTION private.is_college_user() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users u CROSS JOIN private.auth_policy p
    WHERE u.id = (SELECT auth.uid()) AND u.email_confirmed_at IS NOT NULL
      AND lower(split_part(u.email, '@', 2)) = p.allowed_email_domain
      AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until <= now())
  );
$$;
REVOKE ALL ON FUNCTION private.is_college_user() FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_college_user() TO authenticated;

CREATE FUNCTION private.before_user_created(event jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM private.auth_policy p
    WHERE lower(split_part(event->'user'->>'email', '@', 2)) = p.allowed_email_domain)
  THEN RETURN jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'Use your college email to sign in'));
  END IF;
  RETURN '{}'::jsonb;
END;
$$;
REVOKE ALL ON FUNCTION private.before_user_created(jsonb) FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION private.before_user_created(jsonb) TO supabase_auth_admin;
