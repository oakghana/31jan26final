-- Add password_expiry and last_password_change columns to user_profiles
ALTER TABLE public.user_profiles
ADD COLUMN IF NOT EXISTS password_expiry TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS last_password_change TIMESTAMP WITH TIME ZONE;

-- Set password_expiry for all staff to end of current month
UPDATE public.user_profiles
SET password_expiry = date_trunc('month', NOW()) + INTERVAL '1 month' - INTERVAL '1 day',
    last_password_change = COALESCE(last_password_change, NOW())
WHERE role = 'staff';

-- Comment for documentation
COMMENT ON COLUMN public.user_profiles.password_expiry IS 'The date/time when the user must change their password (enforced monthly for staff)';
COMMENT ON COLUMN public.user_profiles.last_password_change IS 'The last time the user changed their password.';
