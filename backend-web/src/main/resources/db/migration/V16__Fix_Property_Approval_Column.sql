-- Fix the approved column to ensure it has the correct default value and constraints
-- This migration ensures that the approved column works correctly with the JPA entity

-- First, update any NULL values to FALSE
UPDATE properties SET approved = FALSE WHERE approved IS NULL;

-- Then ensure the column has the correct default and NOT NULL constraint
ALTER TABLE properties ALTER COLUMN approved SET DEFAULT FALSE;
ALTER TABLE properties ALTER COLUMN approved SET NOT NULL;

-- Add a comment to explain the approval workflow
-- Properties must be explicitly approved by admin before they are visible to renters
-- Owners can see their own properties regardless of approval status