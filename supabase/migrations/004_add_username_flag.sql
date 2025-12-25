-- Add has_set_username column to existing profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS has_set_username BOOLEAN DEFAULT FALSE;

-- Update existing users to have has_set_username = true (they already have usernames)
UPDATE profiles SET has_set_username = TRUE WHERE has_set_username IS NULL OR has_set_username = FALSE;
