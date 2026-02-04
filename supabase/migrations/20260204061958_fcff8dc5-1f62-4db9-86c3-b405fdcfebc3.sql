-- Add unique 10-digit user ID and avatar_url to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS user_code TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Create function to generate unique 10-digit code
CREATE OR REPLACE FUNCTION public.generate_unique_user_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate a random 10-digit number (starting with non-zero)
    new_code := (1000000000 + floor(random() * 9000000000))::TEXT;
    
    -- Check if this code already exists
    SELECT EXISTS(SELECT 1 FROM profiles WHERE user_code = new_code) INTO code_exists;
    
    -- Exit loop if code is unique
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  NEW.user_code := new_code;
  RETURN NEW;
END;
$$;

-- Create trigger to auto-generate user code on insert
DROP TRIGGER IF EXISTS generate_user_code_trigger ON public.profiles;
CREATE TRIGGER generate_user_code_trigger
BEFORE INSERT ON public.profiles
FOR EACH ROW
WHEN (NEW.user_code IS NULL)
EXECUTE FUNCTION public.generate_unique_user_code();

-- Update existing profiles with unique codes
DO $$
DECLARE
  profile_record RECORD;
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  FOR profile_record IN SELECT id FROM profiles WHERE user_code IS NULL LOOP
    LOOP
      new_code := (1000000000 + floor(random() * 9000000000))::TEXT;
      SELECT EXISTS(SELECT 1 FROM profiles WHERE user_code = new_code) INTO code_exists;
      EXIT WHEN NOT code_exists;
    END LOOP;
    UPDATE profiles SET user_code = new_code WHERE id = profile_record.id;
  END LOOP;
END $$;

-- Create storage bucket for avatars
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);