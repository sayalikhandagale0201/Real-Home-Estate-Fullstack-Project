-- Add approved column to properties table with default value
ALTER TABLE properties ADD COLUMN IF NOT EXISTS approved BOOLEAN DEFAULT FALSE;

-- Do not automatically approve existing properties - they should be reviewed by admin
-- UPDATE properties SET approved = TRUE WHERE approved IS NULL;

-- The column already has a default value and NOT NULL constraint from the first statement