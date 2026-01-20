-- Fix member_committees RLS policies to allow proper INSERT/UPDATE/DELETE
-- The previous "FOR ALL" policy was conflicting with the SELECT policy

-- Drop the conflicting policy
DROP POLICY IF EXISTS "Only bureau/admin can manage committees" ON public.member_committees;

-- Create separate policies for INSERT, UPDATE, DELETE
CREATE POLICY "Only bureau/admin can insert committees"
ON public.member_committees FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only bureau/admin can update committees"
ON public.member_committees FOR UPDATE
USING (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only bureau/admin can delete committees"
ON public.member_committees FOR DELETE
USING (public.has_role(auth.uid(), 'bureau') OR public.has_role(auth.uid(), 'admin'));
