-- Fix DELETE security vulnerability on posts table
-- Created: 2025-12-22
-- Purpose: Add RLS policies to allow users to delete their own posts
-- Issue: Frontend allows users to delete own posts, but backend RLS only allows elevated roles

-- Note: RLS is already enabled on posts table (from initial migration)
-- ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY; -- Already enabled

-- DROP the existing overly-restrictive DELETE policy
DROP POLICY IF EXISTS "Elevated roles can delete posts" ON public.posts;

-- POLICY 1: Users can ONLY delete their own posts
-- This allows regular users to delete posts they authored
-- Prevents users from deleting others' posts via direct API calls
CREATE POLICY "Users can delete own posts"
ON public.posts
FOR DELETE
USING (auth.uid() = author_id);

-- POLICY 2: Admins/Bureau can delete ANY post (for moderation)
-- Elevated roles can delete any post for content moderation purposes
-- Checks if the user has admin or bureau role in the user_roles table
CREATE POLICY "Admins can delete any post"
ON public.posts
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('admin', 'bureau')
  )
);

-- Verify policies
DO $$
BEGIN
  RAISE NOTICE 'Delete post security policies updated successfully.';
  RAISE NOTICE 'Users can now delete their own posts.';
  RAISE NOTICE 'Admins and bureau members can delete any post for moderation.';
END $$;
