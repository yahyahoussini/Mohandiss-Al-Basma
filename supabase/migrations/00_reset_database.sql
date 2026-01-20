-- ============================================
-- RESET AND RECREATE DATABASE
-- ============================================
-- Run this FIRST to clean up the incomplete schema
-- Then run 00_complete_database_setup.sql
-- ============================================

-- Drop all tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS public.mission_submissions CASCADE;
DROP TABLE IF EXISTS public.missions CASCADE;
DROP TABLE IF EXISTS public.post_comments CASCADE;
DROP TABLE IF EXISTS public.post_likes CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.points_log CASCADE;
DROP TABLE IF EXISTS public.member_committees CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS public.award_mission_points() CASCADE;
DROP FUNCTION IF EXISTS public.update_member_total_points() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.get_user_committee(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.has_elevated_role(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.has_role(UUID, app_role) CASCADE;

-- Drop enums
DROP TYPE IF EXISTS public.event_type CASCADE;
DROP TYPE IF EXISTS public.post_visibility CASCADE;
DROP TYPE IF EXISTS public.user_status CASCADE;
DROP TYPE IF EXISTS public.committee_type CASCADE;
DROP TYPE IF EXISTS public.app_role CASCADE;

-- Drop storage bucket policies
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;

-- Delete storage bucket
DELETE FROM storage.buckets WHERE id = 'club_assets';

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Database reset complete!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next step: Run 00_complete_database_setup.sql to recreate everything';
END $$;
