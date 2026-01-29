-- Add Regional Manager role to the system
-- Regional Manager can see all staff in their assigned location check-in/check-out records
-- and has all permissions of department head

-- Update role constraint to include regional_manager
ALTER TABLE public.user_profiles
DROP CONSTRAINT IF EXISTS user_profiles_role_check;

ALTER TABLE public.user_profiles
ADD CONSTRAINT user_profiles_role_check
CHECK (role IN ('admin', 'it-admin', 'department_head', 'regional_manager', 'staff', 'nsp', 'intern', 'contract'));

-- Update any users with invalid roles to staff (shouldn't be needed but good practice)
UPDATE public.user_profiles
SET role = 'staff'
WHERE role NOT IN ('admin', 'it-admin', 'department_head', 'regional_manager', 'staff', 'nsp', 'intern', 'contract');

-- Log the role addition
INSERT INTO public.audit_logs (
    action,
    table_name,
    new_values,
    created_at
)
VALUES (
    'system_configuration',
    'user_profiles',
    jsonb_build_object(
        'change', 'added_regional_manager_role',
        'valid_roles', ARRAY['admin', 'it-admin', 'department_head', 'regional_manager', 'staff', 'nsp', 'intern', 'contract']
    ),
    NOW()
);