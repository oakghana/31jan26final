-- Create regional_manager_locations table for many-to-many relationship
-- Allows regional managers to be assigned to multiple locations

CREATE TABLE IF NOT EXISTS public.regional_manager_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regional_manager_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES public.geofence_locations(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_by UUID REFERENCES auth.users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Ensure no duplicate assignments
  UNIQUE(regional_manager_id, location_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_regional_manager_locations_manager ON public.regional_manager_locations(regional_manager_id);
CREATE INDEX IF NOT EXISTS idx_regional_manager_locations_location ON public.regional_manager_locations(location_id);
CREATE INDEX IF NOT EXISTS idx_regional_manager_locations_active ON public.regional_manager_locations(is_active);

-- Enable RLS
ALTER TABLE public.regional_manager_locations ENABLE ROW LEVEL SECURITY;

-- Policy: Regional managers can view their own location assignments
CREATE POLICY "Regional managers can view their own assignments" ON public.regional_manager_locations
  FOR SELECT
  USING (
    regional_manager_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'regional_manager'
    )
  );

-- Policy: Admins can manage all regional manager location assignments
CREATE POLICY "Admins can manage regional manager assignments" ON public.regional_manager_locations
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create trigger for updated_at
CREATE TRIGGER update_regional_manager_locations_updated_at BEFORE UPDATE ON public.regional_manager_locations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Log the change
INSERT INTO public.audit_logs (
    action,
    table_name,
    new_values,
    created_at
)
VALUES (
    'CREATE_TABLE',
    'regional_manager_locations',
    jsonb_build_object(
        'description', 'Created regional_manager_locations table for many-to-many relationship between regional managers and locations',
        'columns', ARRAY['id', 'regional_manager_id', 'location_id', 'assigned_at', 'assigned_by', 'is_active', 'created_at', 'updated_at'],
        'indexes', ARRAY['idx_regional_manager_locations_manager', 'idx_regional_manager_locations_location', 'idx_regional_manager_locations_active'],
        'policies', ARRAY['Regional managers can view their own assignments', 'Admins can manage regional manager assignments']
    ),
    NOW()
);