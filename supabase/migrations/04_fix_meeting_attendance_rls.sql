-- Fix RLS policies for meeting_attendance table
-- This migration ensures authenticated users can properly access and manage meeting attendance

-- Enable RLS on meeting_attendance table
ALTER TABLE meeting_attendance ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view all meeting attendance" ON meeting_attendance;
DROP POLICY IF EXISTS "Users can insert their own attendance" ON meeting_attendance;
DROP POLICY IF EXISTS "Users can update their own attendance" ON meeting_attendance;
DROP POLICY IF EXISTS "Users can delete their own attendance" ON meeting_attendance;

-- Allow all authenticated users to view all attendance (for participant lists)
CREATE POLICY "Users can view all meeting attendance"
  ON meeting_attendance FOR SELECT
  TO authenticated
  USING (true);

-- Allow users to insert their own attendance
CREATE POLICY "Users can insert their own attendance"
  ON meeting_attendance FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own attendance
CREATE POLICY "Users can update their own attendance"
  ON meeting_attendance FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own attendance
CREATE POLICY "Users can delete their own attendance"
  ON meeting_attendance FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
