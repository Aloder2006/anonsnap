-- ========================================
-- Spam Protection: 1 Image Per Day Per Sender
-- ========================================

-- Create table to track uploads by IP and recipient
CREATE TABLE IF NOT EXISTS upload_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address TEXT NOT NULL,
  recipient_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  upload_date DATE DEFAULT CURRENT_DATE,
  UNIQUE(ip_address, recipient_id, upload_date)
);

-- Create trigger to automatically set upload_date
CREATE OR REPLACE FUNCTION set_upload_date()
RETURNS TRIGGER AS $$
BEGIN
  NEW.upload_date := NEW.uploaded_at::DATE;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_upload_date_trigger
  BEFORE INSERT ON upload_tracking
  FOR EACH ROW
  EXECUTE FUNCTION set_upload_date();

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_upload_tracking_ip_recipient 
  ON upload_tracking(ip_address, recipient_id);

CREATE INDEX IF NOT EXISTS idx_upload_tracking_date 
  ON upload_tracking(uploaded_at);

-- Function to check if IP can upload to recipient today
CREATE OR REPLACE FUNCTION can_upload_today(
  p_ip_address TEXT,
  p_recipient_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  upload_count INTEGER;
BEGIN
  -- Count uploads from this IP to this recipient today
  SELECT COUNT(*) INTO upload_count
  FROM upload_tracking
  WHERE ip_address = p_ip_address
    AND recipient_id = p_recipient_id
    AND upload_date = CURRENT_DATE;
  
  -- Return true if no uploads today, false otherwise
  RETURN upload_count = 0;
END;
$$ LANGUAGE plpgsql;

-- Function to record upload attempt
CREATE OR REPLACE FUNCTION record_upload(
  p_ip_address TEXT,
  p_recipient_id UUID
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO upload_tracking (ip_address, recipient_id)
  VALUES (p_ip_address, p_recipient_id)
  ON CONFLICT (ip_address, recipient_id, upload_date)
  DO NOTHING;
END;
$$ LANGUAGE plpgsql;

-- Cleanup old records (older than 30 days) - run this periodically
CREATE OR REPLACE FUNCTION cleanup_old_upload_tracking()
RETURNS VOID AS $$
BEGIN
  DELETE FROM upload_tracking
  WHERE uploaded_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on upload_tracking
ALTER TABLE upload_tracking ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can check if they can upload (for the function)
CREATE POLICY "Allow upload tracking checks"
  ON upload_tracking FOR SELECT
  USING (true);

-- Policy: Anyone can insert upload records
CREATE POLICY "Allow upload tracking inserts"
  ON upload_tracking FOR INSERT
  WITH CHECK (true);
