-- Add slug column to posts table for SEO-friendly URLs
-- Migration: Add post slugs
-- Created: 2026-01-19

-- Add slug column
ALTER TABLE posts 
ADD COLUMN IF NOT EXISTS slug TEXT;

-- Create unique index on slug for fast lookups
CREATE UNIQUE INDEX IF NOT EXISTS posts_slug_idx ON posts(slug) WHERE slug IS NOT NULL;

-- Generate slugs for existing posts from titles
-- This is a one-time operation for existing data
UPDATE posts
SET slug = LOWER(
  REGEXP_REPLACE(
    REGEXP_REPLACE(
      REGEXP_REPLACE(title, '[éèêë]', 'e', 'g'),
      '[àáâãäå]', 'a', 'g'
    ),
    '[^a-z0-9\s-]', '', 'g'
  )
)
WHERE slug IS NULL;

-- Replace spaces with hyphens
UPDATE posts
SET slug = REGEXP_REPLACE(slug, '\s+', '-', 'g')
WHERE slug IS NOT NULL;

-- Remove multiple consecutive hyphens
UPDATE posts
SET slug = REGEXP_REPLACE(slug, '-+', '-', 'g')
WHERE slug IS NOT NULL;

-- Make slugs unique by appending numbers if needed
DO $$
DECLARE
  post_record RECORD;
  new_slug TEXT;
  counter INTEGER;
BEGIN
  FOR post_record IN 
    SELECT id, slug 
    FROM posts 
    WHERE slug IS NOT NULL
    ORDER BY created_at
  LOOP
    counter := 1;
    new_slug := post_record.slug;
    
    -- Check if slug already exists for another post
    WHILE EXISTS (
      SELECT 1 FROM posts 
      WHERE slug = new_slug 
      AND id != post_record.id
    ) LOOP
      new_slug := post_record.slug || '-' || counter;
      counter := counter + 1;
    END LOOP;
    
    -- Update with unique slug
    IF new_slug != post_record.slug THEN
      UPDATE posts SET slug = new_slug WHERE id = post_record.id;
    END IF;
  END LOOP;
END $$;

-- Now make slug NOT NULL for future posts
ALTER TABLE posts 
ALTER COLUMN slug SET NOT NULL;

-- Add constraint to ensure slugs follow the pattern
ALTER TABLE posts 
ADD CONSTRAINT posts_slug_format_check 
CHECK (slug ~ '^[a-z0-9-]+$');

-- Add comment
COMMENT ON COLUMN posts.slug IS 'SEO-friendly URL slug generated from title';
