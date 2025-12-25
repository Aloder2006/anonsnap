-- Add username change tracking
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS username_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Function to check if user can change username (30 days cooldown)
CREATE OR REPLACE FUNCTION can_change_username(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  last_update TIMESTAMP WITH TIME ZONE;
BEGIN
  SELECT username_updated_at INTO last_update
  FROM profiles
  WHERE user_id = p_user_id;
  
  -- Allow change if never changed or 30 days have passed
  RETURN last_update IS NULL OR 
         last_update < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Update the profiles UPDATE policy to allow username changes
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
