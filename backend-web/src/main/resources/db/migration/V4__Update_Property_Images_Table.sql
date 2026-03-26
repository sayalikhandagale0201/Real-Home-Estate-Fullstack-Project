-- Update the property_images table to better handle image data
-- Ensure the image_url column can store large base64 strings
ALTER TABLE property_images 
ALTER COLUMN image_url TYPE TEXT;

-- Add an index for better performance
CREATE INDEX IF NOT EXISTS idx_property_images_property_id ON property_images(property_id);

-- Check current data
SELECT COUNT(*) FROM property_images;