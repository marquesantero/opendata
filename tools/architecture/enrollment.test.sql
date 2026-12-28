-- Test fixture only. Run via check_rls.py. Never deploy this file as a migration.
BEGIN;
DO $$
BEGIN
  IF current_setting('opendata.fixture', true) IS DISTINCT FROM 'synthetic'
     OR current_setting('listen_addresses') <> '' THEN
    RAISE EXCEPTION 'A disposable test cluster is required';
  END IF;
END $$;

-- The test harness supplies claims in place of a gateway. No token is verified here.
CREATE ROLE anon NOLOGIN NOBYPASSRLS;
CREATE SCHEMA auth;
CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$
  SELECT coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$$;
CREATE SCHEMA academy;
CREATE TABLE academy.enrollment (
  learner_uid text NOT NULL,
  track_id text NOT NULL CHECK (track_id = 'data-engineering'),
  edition text NOT NULL CHECK (edition = '2026.12'),
  enrolled_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (learner_uid, track_id, edition)
);
ALTER TABLE academy.enrollment ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy.enrollment FORCE ROW LEVEL SECURITY;
REVOKE ALL ON academy.enrollment FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA academy, auth TO anon;
GRANT SELECT (learner_uid, track_id, edition, enrolled_at),
  DELETE, INSERT (learner_uid, track_id, edition) ON academy.enrollment TO anon;

-- In the prototype, a restrictive policy checks the origin and pilot membership.
-- A separate permissive policy authorizes only the subject's rows.
CREATE POLICY pilot ON academy.enrollment AS RESTRICTIVE FOR ALL TO anon
  USING (
    auth.jwt()->>'iss' = 'https://securetoken.google.com/demo-opendataacademy'
    AND auth.jwt()->>'aud' = 'demo-opendataacademy'
    AND auth.jwt()#>>'{firebase,sign_in_provider}' = 'google.com'
    AND auth.jwt()->>'sub' IN ('student-A', 'student-B')
  );
CREATE POLICY own_enrollment ON academy.enrollment FOR ALL TO anon
  USING (learner_uid = (SELECT auth.jwt()->>'sub'))
  WITH CHECK (learner_uid = (SELECT auth.jwt()->>'sub'));

SET LOCAL ROLE anon;
DO $$
DECLARE
  a jsonb := '{"iss":"https://securetoken.google.com/demo-opendataacademy",
               "aud":"demo-opendataacademy","sub":"student-A",
               "firebase":{"sign_in_provider":"google.com"}}';
  b jsonb := a || '{"sub":"student-B"}'::jsonb;
  claims jsonb;
  previous_time timestamptz;
  n integer;
BEGIN
  PERFORM set_config('request.jwt.claims', a::text, true);
  INSERT INTO academy.enrollment (learner_uid, track_id, edition)
    VALUES ('student-A', 'data-engineering', '2026.12');
  IF (SELECT count(*) FROM academy.enrollment) <> 1 THEN RAISE EXCEPTION 'own read'; END IF;
  BEGIN
    INSERT INTO academy.enrollment (learner_uid, track_id, edition)
      VALUES ('student-A', 'data-engineering', '2026.12');
    RAISE EXCEPTION 'replay created another row';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    UPDATE academy.enrollment SET enrolled_at = now();
    RAISE EXCEPTION 'unexpected update';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO academy.enrollment (learner_uid, track_id, edition)
      VALUES ('student-A', 'data-engineering', 'invalid');
    RAISE EXCEPTION 'invalid edition';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO academy.enrollment (learner_uid, track_id, edition, enrolled_at)
      VALUES ('student-A', 'data-engineering', '2026.12', '2000-01-01');
    RAISE EXCEPTION 'forged enrollment date';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  FOREACH claims IN ARRAY ARRAY[
    '{}'::jsonb, a - 'sub', a || '{"sub":"not-in-pilot"}'::jsonb,
    a || '{"iss":"https://securetoken.google.com/demo-other"}'::jsonb,
    a || '{"aud":"demo-other"}'::jsonb,
    a || '{"firebase":{"sign_in_provider":"anonymous"}}'::jsonb, b
  ] LOOP
    PERFORM set_config('request.jwt.claims', claims::text, true);
    IF EXISTS (SELECT FROM academy.enrollment) THEN RAISE EXCEPTION 'unexpected read'; END IF;
    DELETE FROM academy.enrollment;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n <> 0 THEN RAISE EXCEPTION 'unexpected delete'; END IF;
    BEGIN
      INSERT INTO academy.enrollment (learner_uid, track_id, edition)
        VALUES (CASE WHEN claims=b THEN 'student-A' ELSE coalesce(claims->>'sub','student-B') END,
                'data-engineering', '2026.12');
      RAISE EXCEPTION 'unexpected insert';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
  END LOOP;
  PERFORM set_config('request.jwt.claims', b::text, true);
  INSERT INTO academy.enrollment (learner_uid, track_id, edition)
    VALUES ('student-B', 'data-engineering', '2026.12') RETURNING enrolled_at INTO previous_time;
  DELETE FROM academy.enrollment;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 1 THEN RAISE EXCEPTION 'own delete'; END IF;
  INSERT INTO academy.enrollment (learner_uid, track_id, edition)
    VALUES ('student-B', 'data-engineering', '2026.12');
  DELETE FROM academy.enrollment WHERE learner_uid='student-B' AND track_id='data-engineering'
    AND edition='2026.12' AND enrolled_at=previous_time;
  IF NOT EXISTS (SELECT FROM academy.enrollment WHERE learner_uid='student-B') THEN
    RAISE EXCEPTION 'stale withdrawal deleted new enrollment';
  END IF;
  PERFORM set_config('request.jwt.claims', a::text, true);
  IF (SELECT count(*) FROM academy.enrollment WHERE learner_uid='student-A') <> 1 THEN
    RAISE EXCEPTION 'lost enrollment';
  END IF;
  RAISE NOTICE 'OK: local RLS, synthetic claims, own data, replay, invalid edition and denied access';
END $$;
ROLLBACK;
