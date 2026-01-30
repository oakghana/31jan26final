declare module "@/types/geofence" {
  export interface GeofenceLocation {
    id: string
    name?: string
    address?: string
    latitude?: number | string
    longitude?: number | string
    radius_meters?: number | string
    check_in_start_time?: string
    check_out_end_time?: string
    require_early_checkout_reason?: boolean
    working_hours_description?: string
  }
}
