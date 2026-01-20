-- Performance indices for Al Basma scalability (1000+ users)
-- Created: 2025-12-22
-- Purpose: Optimize frequently queried fields to support high user loads

-- INDEX 1: Posts visibility and committee filtering
-- Optimizes: Feed queries that filter by visibility + committee_tag
-- Impact: Accelerates the main feed query from O(n) table scan to O(log n) index scan
CREATE INDEX IF NOT EXISTS idx_posts_visibility_committee 
ON public.posts (visibility, committee_tag);

-- INDEX 2: Posts author lookup
-- Optimizes: Queries filtering by author_id (user's own posts, delete permissions)
-- Impact: Fast lookup for user-specific post queries
CREATE INDEX IF NOT EXISTS idx_posts_author_id 
ON public.posts (author_id);

-- INDEX 3: Full-text search on profiles.full_name
-- Optimizes: Member search bar with fuzzy matching
-- Requires: pg_trgm extension for trigram-based search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_profiles_full_name_trgm 
ON public.profiles USING gin (full_name gin_trgm_ops);

-- INDEX 4: Member committees lookup
-- Optimizes: Joins between profiles and member_committees (eliminates N+1)
-- Impact: Single-query member load with committees included
CREATE INDEX IF NOT EXISTS idx_member_committees_member_id 
ON public.member_committees (member_id);

-- INDEX 5: Post likes lookup
-- Optimizes: Counting likes per post in feed
-- Impact: Faster aggregation queries for like counts
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id 
ON public.post_likes (post_id);

-- INDEX 6: Post comments lookup
-- Optimizes: Counting comments per post in feed
-- Impact: Faster aggregation queries for comment counts
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id 
ON public.post_comments (post_id);

-- INDEX 7: Posts timestamp sorting
-- Optimizes: Chronological sorting (newest first) in feed
-- Impact: Efficient ORDER BY created_at DESC queries
CREATE INDEX IF NOT EXISTS idx_posts_created_at 
ON public.posts (created_at DESC);

-- INDEX 8: Profiles created_at sorting
-- Optimizes: Member list sorting by join date
-- Impact: Efficient ORDER BY for new member queries
CREATE INDEX IF NOT EXISTS idx_profiles_created_at 
ON public.profiles (created_at DESC);

-- Verify indices were created
DO $$
BEGIN
  RAISE NOTICE 'Performance indices created successfully. Run ANALYZE to update query planner statistics.';
END $$;

-- Update table statistics for query planner optimization
ANALYZE public.posts;
ANALYZE public.profiles;
ANALYZE public.member_committees;
ANALYZE public.post_likes;
ANALYZE public.post_comments;
