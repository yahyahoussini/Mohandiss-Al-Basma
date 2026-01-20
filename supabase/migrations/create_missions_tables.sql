-- Missions & Gamification Module - Database Schema
-- Created: 2025-12-22
-- Purpose: Enable users to claim tasks and earn points automatically upon admin approval

-- ============================================
-- TABLE 1: missions
-- ============================================
CREATE TABLE public.missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  points_reward INTEGER NOT NULL CHECK (points_reward > 0),
  committee_tag committee_type,  -- NULL = available to all committees
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABLE 2: mission_submissions
-- ============================================
CREATE TABLE public.mission_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proof_text TEXT NOT NULL,  -- User's proof of completion (text or link)
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_feedback TEXT,  -- Admin's comment on approval/rejection
  reviewed_by UUID REFERENCES public.profiles(id),  -- Admin who reviewed
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(mission_id, user_id)  -- One submission per user per mission
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_submissions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES: missions
-- ============================================

-- SELECT: All authenticated users can view open missions
CREATE POLICY "Authenticated users can view missions"
ON public.missions
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- INSERT: Only elevated roles can create missions
CREATE POLICY "Elevated roles can create missions"
ON public.missions
FOR INSERT
WITH CHECK (public.has_elevated_role(auth.uid()));

-- UPDATE: Creator or elevated roles can edit missions
CREATE POLICY "Creator or elevated roles can update missions"
ON public.missions
FOR UPDATE
USING (
  created_by = auth.uid() 
  OR public.has_elevated_role(auth.uid())
);

-- DELETE: Only elevated roles can delete missions
CREATE POLICY "Elevated roles can delete missions"
ON public.missions
FOR DELETE
USING (public.has_elevated_role(auth.uid()));

-- ============================================
-- RLS POLICIES: mission_submissions
-- ============================================

-- SELECT: Users can view own submissions; admins can view all
CREATE POLICY "Users can view own submissions"
ON public.mission_submissions
FOR SELECT
USING (
  user_id = auth.uid() 
  OR public.has_elevated_role(auth.uid())
);

-- INSERT: Users can submit proof if mission is open
CREATE POLICY "Users can submit proof for open missions"
ON public.mission_submissions
FOR INSERT
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.missions
    WHERE id = mission_id AND status = 'open'
  )
);

-- UPDATE: Users can edit pending submissions; admins can approve/reject
CREATE POLICY "Users can update pending submissions"
ON public.mission_submissions
FOR UPDATE
USING (
  (user_id = auth.uid() AND status = 'pending')
  OR public.has_elevated_role(auth.uid())
);

-- DELETE: Only admins can delete submissions
CREATE POLICY "Elevated roles can delete submissions"
ON public.mission_submissions
FOR DELETE
USING (public.has_elevated_role(auth.uid()));

-- ============================================
-- AUTOMATION: Automatic Point Reward Trigger
-- ============================================

-- Function to automatically award points when submission is approved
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
  -- Only execute when status changes TO 'approved' (not already approved)
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    -- Get mission details
    SELECT points_reward, title INTO mission_points, mission_title
    FROM public.missions
    WHERE id = NEW.mission_id;
    
    -- Insert into points_log (existing trigger will update total_points automatically)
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
    
    -- Update reviewed metadata
    NEW.reviewed_at = now();
    
    RAISE NOTICE 'Awarded % points to user % for mission: %', mission_points, NEW.user_id, mission_title;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger that fires BEFORE UPDATE on mission_submissions
CREATE TRIGGER trigger_award_mission_points
BEFORE UPDATE ON public.mission_submissions
FOR EACH ROW
EXECUTE FUNCTION public.award_mission_points();

-- ============================================
-- PERFORMANCE INDICES
-- ============================================

-- Index for filtering open missions by committee
CREATE INDEX IF NOT EXISTS idx_missions_status_committee 
ON public.missions (status, committee_tag);

-- Index for finding pending submissions
CREATE INDEX IF NOT EXISTS idx_submissions_status 
ON public.mission_submissions (status);

-- Index for user's submission history
CREATE INDEX IF NOT EXISTS idx_submissions_user_id 
ON public.mission_submissions (user_id);

-- Index for mission submissions lookup
CREATE INDEX IF NOT EXISTS idx_submissions_mission_id 
ON public.mission_submissions (mission_id);

-- ============================================
-- UPDATE TIMESTAMP TRIGGERS
-- ============================================

CREATE TRIGGER update_missions_updated_at
BEFORE UPDATE ON public.missions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_mission_submissions_updated_at
BEFORE UPDATE ON public.mission_submissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

-- ============================================
-- VERIFICATION
-- ============================================
DO $$
BEGIN
  RAISE NOTICE '✅ Missions & Gamification tables created successfully';
  RAISE NOTICE '✅ RLS policies configured';
  RAISE NOTICE '✅ Automatic point reward trigger installed';
  RAISE NOTICE '✅ Performance indices created';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Test mission creation via admin interface';
  RAISE NOTICE '2. Test submission and approval workflow';
  RAISE NOTICE '3. Verify points are awarded automatically';
END $$;
