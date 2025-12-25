-- تحديث دالة record_upload فقط
-- شغّل هذا في Supabase SQL Editor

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
