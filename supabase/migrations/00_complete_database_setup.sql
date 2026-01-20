-- ============================================
-- COMPLETE DATABASE SETUP FOR MOHANDISS AL BASMA
-- ============================================
-- This script sets up the entire database schema for the new Supabase project
-- Run this script in your Supabase SQL Editor
-- ============================================

-- ============================================
-- 1. CREATE ENUMS
-- ============================================

CREATE TYPE public.app_role AS ENUM ('bureau', 'admin', 'respo', 'member', 'embesa');
CREATE TYPE public.committee_type AS ENUM ('Sponsoring', 'Communication', 'Event', 'Technique', 'Media', 'Bureau');
CREATE TYPE public.user_status AS ENUM ('active', 'embesa', 'banned', 'pending');
CREATE TYPE public.post_visibility AS ENUM ('public', 'internal_all', 'committee_only');
CREATE TYPE public.event_type AS ENUM ('online', 'presential');

-- ============================================
-- 2. CREATE TABLES
-- ============================================

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  committee committee_type,
  status user_status NOT NULL DEFAULT 'pending',
  avatar_url TEXT,
  total_points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'member',
  UNIQUE (user_id)
);

-- Member committees table (many-to-many relationship)
CREATE TABLE public.member_committees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  committee committee_type NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (member_id, committee)
);

-- Points log table
CREATE TABLE public.points_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_description TEXT NOT NULL,
  complexity_score INTEGER NOT NULL CHECK (complexity_score > 0),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  admin_comment TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Posts table
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  slug TEXT NOT NULL,
  image_url TEXT,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  visibility post_visibility NOT NULL DEFAULT 'internal_all',
  committee_tag committee_type,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Post likes table
CREATE TABLE public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (post_id, user_id)
);

-- Post comments table
CREATE TABLE public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Events table
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  date TIMESTAMPTZ NOT NULL,
  location TEXT,
  type event_type NOT NULL DEFAULT 'presential',
  target_audience committee_type DEFAULT NULL,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Missions table
CREATE TABLE public.missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  points_reward INTEGER NOT NULL CHECK (points_reward > 0),
  committee_tag committee_type,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mission submissions table
CREATE TABLE public.mission_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proof_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_feedback TEXT,
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(mission_id, user_id)
);

-- ============================================
-- 3. CREATE INDICES
-- ============================================

-- Posts indices
CREATE UNIQUE INDEX posts_slug_idx ON public.posts(slug);
CREATE INDEX idx_posts_visibility ON public.posts(visibility);
CREATE INDEX idx_posts_author_id ON public.posts(author_id);
CREATE INDEX idx_posts_created_at ON public.posts(created_at DESC);

-- Post likes indices
CREATE INDEX idx_post_likes_post_id ON public.post_likes(post_id);
CREATE INDEX idx_post_likes_user_id ON public.post_likes(user_id);

-- Post comments indices
CREATE INDEX idx_post_comments_post_id ON public.post_comments(post_id);
CREATE INDEX idx_post_comments_user_id ON public.post_comments(user_id);

-- Points log indices
CREATE INDEX idx_points_log_member_id ON public.points_log(member_id);
CREATE INDEX idx_points_log_date ON public.points_log(date DESC);

-- Member committees indices
CREATE INDEX idx_member_committees_member_id ON public.member_committees(member_id);
CREATE INDEX idx_member_committees_committee ON public.member_committees(committee);

-- Missions indices
CREATE INDEX idx_missions_status_committee ON public.missions(status, committee_tag);

-- Mission submissions indices
CREATE INDEX idx_submissions_status ON public.mission_submissions(status);
CREATE INDEX idx_submissions_user_id ON public.mission_submissions(user_id);
CREATE INDEX idx_submissions_mission_id ON public.mission_submissions(mission_id);

-- ============================================
-- 4. ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_committees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.points_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_submissions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 5. CREATE SECURITY FUNCTIONS
-- ============================================

-- Function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check if user has elevated role
CREATE OR REPLACE FUNCTION public.has_elevated_role(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('bureau', 'admin', 'respo')
  )
$$;

-- Function to get user's committee
CREATE OR REPLACE FUNCTION public.get_user_committee(_user_id UUID)
RETURNS committee_type
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT committee FROM public.profiles WHERE id = _user_id
$$;

-- ============================================
-- 6. CREATE RLS POLICIES
-- ============================================

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
ON public.profiles FOR SELECT
USING (true);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- User roles policies
CREATE POLICY "Users can view own role"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id OR public.has_elevated_role(auth.uid()));

CREATE POLICY "Only bureau/admin can manage roles"
ON public.user_roles FOR ALL
USING (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));

-- Member committees policies
CREATE POLICY "Everyone can view committees"
ON public.member_committees FOR SELECT
USING (true);

CREATE POLICY "Only bureau/admin can insert committees"
ON public.member_committees FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only bureau/admin can update committees"
ON public.member_committees FOR UPDATE
USING (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only bureau/admin can delete committees"
ON public.member_committees FOR DELETE
USING (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));

-- Points log policies
CREATE POLICY "Users can view own points"
ON public.points_log FOR SELECT
USING (member_id = auth.uid() OR public.has_elevated_role(auth.uid()));

CREATE POLICY "Elevated roles can insert points"
ON public.points_log FOR INSERT
WITH CHECK (public.has_elevated_role(auth.uid()));

CREATE POLICY "Elevated roles can update points"
ON public.points_log FOR UPDATE
USING (public.has_elevated_role(auth.uid()));

CREATE POLICY "Elevated roles can delete points"
ON public.points_log FOR DELETE
USING (public.has_elevated_role(auth.uid()));

-- Posts policies
CREATE POLICY "Public posts viewable by anyone"
ON public.posts FOR SELECT
USING (visibility = 'public');

CREATE POLICY "Internal posts viewable by authenticated users"
ON public.posts FOR SELECT
USING (visibility = 'internal_all' AND auth.uid() IS NOT NULL);

CREATE POLICY "Committee posts viewable by committee members"
ON public.posts FOR SELECT
USING (
  visibility = 'committee_only'
  AND (
    public.get_user_committee(auth.uid()) = committee_tag
    OR public.has_elevated_role(auth.uid())
  )
);

CREATE POLICY "Active members can create posts"
ON public.posts FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL 
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND status = 'active'
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'embesa'
  )
);

CREATE POLICY "Authors and elevated roles can update posts"
ON public.posts FOR UPDATE
USING (author_id = auth.uid() OR public.has_elevated_role(auth.uid()));

CREATE POLICY "Authors and elevated roles can delete posts"
ON public.posts FOR DELETE
USING (author_id = auth.uid() OR public.has_elevated_role(auth.uid()));

-- Post likes policies
CREATE POLICY "Users can view all likes"
ON public.post_likes FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can like posts"
ON public.post_likes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike posts"
ON public.post_likes FOR DELETE
USING (auth.uid() = user_id);

-- Post comments policies
CREATE POLICY "Users can view all comments"
ON public.post_comments FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can comment on posts"
ON public.post_comments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
ON public.post_comments FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Authors and elevated roles can delete comments"
ON public.post_comments FOR DELETE
USING (auth.uid() = user_id OR public.has_elevated_role(auth.uid()));

-- Events policies
CREATE POLICY "Events viewable by authenticated users"
ON public.events FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Elevated roles can manage events"
ON public.events FOR ALL
USING (public.has_elevated_role(auth.uid()));

-- Missions policies
CREATE POLICY "Authenticated users can view missions"
ON public.missions FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Elevated roles can create missions"
ON public.missions FOR INSERT
WITH CHECK (public.has_elevated_role(auth.uid()));

CREATE POLICY "Creator or elevated roles can update missions"
ON public.missions FOR UPDATE
USING (created_by = auth.uid() OR public.has_elevated_role(auth.uid()));

CREATE POLICY "Elevated roles can delete missions"
ON public.missions FOR DELETE
USING (public.has_elevated_role(auth.uid()));

-- Mission submissions policies
CREATE POLICY "Users can view own submissions"
ON public.mission_submissions FOR SELECT
USING (user_id = auth.uid() OR public.has_elevated_role(auth.uid()));

CREATE POLICY "Users can submit proof for open missions"
ON public.mission_submissions FOR INSERT
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.missions
    WHERE id = mission_id AND status = 'open'
  )
);

CREATE POLICY "Users can update pending submissions"
ON public.mission_submissions FOR UPDATE
USING (
  (user_id = auth.uid() AND status = 'pending')
  OR public.has_elevated_role(auth.uid())
);

CREATE POLICY "Elevated roles can delete submissions"
ON public.mission_submissions FOR DELETE
USING (public.has_elevated_role(auth.uid()));

-- ============================================
-- 7. CREATE TRIGGERS AND FUNCTIONS
-- ============================================

-- Function to update total points
CREATE OR REPLACE FUNCTION public.update_member_total_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles
    SET total_points = (
      SELECT COALESCE(SUM(complexity_score), 0)
      FROM public.points_log
      WHERE member_id = NEW.member_id
    )
    WHERE id = NEW.member_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles
    SET total_points = (
      SELECT COALESCE(SUM(complexity_score), 0)
      FROM public.points_log
      WHERE member_id = OLD.member_id
    )
    WHERE id = OLD.member_id;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE public.profiles
    SET total_points = (
      SELECT COALESCE(SUM(complexity_score), 0)
      FROM public.points_log
      WHERE member_id = NEW.member_id
    )
    WHERE id = NEW.member_id;
    
    IF OLD.member_id != NEW.member_id THEN
      UPDATE public.profiles
      SET total_points = (
        SELECT COALESCE(SUM(complexity_score), 0)
        FROM public.points_log
        WHERE member_id = OLD.member_id
      )
      WHERE id = OLD.member_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER on_points_log_change
AFTER INSERT OR UPDATE OR DELETE ON public.points_log
FOR EACH ROW
EXECUTE FUNCTION public.update_member_total_points();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_posts_updated_at
BEFORE UPDATE ON public.posts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_missions_updated_at
BEFORE UPDATE ON public.missions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_mission_submissions_updated_at
BEFORE UPDATE ON public.mission_submissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

-- Function to award mission points automatically
CREATE OR REPLACE FUNCTION public.award_mission_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  mission_points INTEGER;
  mission_title TEXT;
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    SELECT points_reward, title INTO mission_points, mission_title
    FROM public.missions
    WHERE id = NEW.mission_id;
    
    INSERT INTO public.points_log (
      member_id,
      task_description,
      complexity_score,
      admin_comment,
      created_by
    ) VALUES (
      NEW.user_id,
      'Mission: ' || mission_title,
      mission_points,
      COALESCE(NEW.admin_feedback, 'Mission completed successfully'),
      COALESCE(NEW.reviewed_by, auth.uid())
    );
    
    NEW.reviewed_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_award_mission_points
BEFORE UPDATE ON public.mission_submissions
FOR EACH ROW
EXECUTE FUNCTION public.award_mission_points();

-- ============================================
-- 8. ENABLE STORAGE
-- ============================================

-- Create storage bucket for club assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('club_assets', 'club_assets', true);

-- Storage policies for club_assets
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'club_assets');

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'club_assets'
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can update own files"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'club_assets'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'club_assets'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================
-- SETUP COMPLETE!
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Database schema created successfully!';
  RAISE NOTICE '✅ All tables, indices, and RLS policies configured';
  RAISE NOTICE '✅ Triggers and functions installed';
  RAISE NOTICE '✅ Storage bucket created';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Update your .env file with new Supabase credentials';
  RAISE NOTICE '2. Configure authentication providers in Supabase dashboard';
  RAISE NOTICE '3. Test the application connection';
END $$;
