-- Add foreign key relationship between user_roles and profiles
-- This allows Supabase PostgREST to join these tables in queries

-- First, drop the existing foreign key to auth.users
ALTER TABLE public.user_roles
DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;

-- Add a new foreign key to profiles instead
-- Since profiles.id also references auth.users(id), this maintains referential integrity
ALTER TABLE public.user_roles
ADD CONSTRAINT user_roles_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES public.profiles(id) 
ON DELETE CASCADE;

-- Refresh the schema cache
NOTIFY pgrst, 'reload schema';
