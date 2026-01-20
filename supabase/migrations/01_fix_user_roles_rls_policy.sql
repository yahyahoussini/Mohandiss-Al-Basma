-- Fix RLS policy for user_roles to allow everyone to view roles
-- This enables the Supabase query to join user_roles table

-- Drop the restrictive policy
DROP POLICY IF EXISTS "Users can view own role" ON public.user_roles;

-- Create a more permissive policy for SELECT
CREATE POLICY "Everyone can view user roles"
ON public.user_roles FOR SELECT
USING (true);

-- Keep the restrictive policy for modifications
-- (bureau/admin can manage roles)
