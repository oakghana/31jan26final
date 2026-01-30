"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { MapPin, Plus, Trash2, Users, AlertTriangle } from "lucide-react"
import { useNotifications } from "@/components/ui/notification-system"

interface RegionalManager {
  id: string
  first_name: string
  last_name: string
  email: string
  employee_id: string
}

interface Location {
  id: string
  name: string
  address: string
  district_id: string
  districts?: {
    id: string
    name: string
  }
}

interface Assignment {
  id: string
  regional_manager_id: string
  location_id: string
  assigned_at: string
  is_active: boolean
  geofence_locations?: Location
}

export function RegionalManagerAssignments() {
  const [regionalManagers, setRegionalManagers] = useState<RegionalManager[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [regions, setRegions] = useState<{ id: string; name: string }[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedManager, setSelectedManager] = useState<string>("")
  const [selectedLocations, setSelectedLocations] = useState<string[]>([])
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)
  const [isRegionDialogOpen, setIsRegionDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedRegion, setSelectedRegion] = useState<string>("")
  const { showSuccess, showError } = useNotifications()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      await Promise.all([
        fetchRegionalManagers(),
        fetchLocations(),
        fetchRegions(),
        fetchAssignments()
      ])
    } catch (error) {
      console.error("Error fetching data:", error)
      setError("Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  const fetchRegionalManagers = async () => {
    try {
      const response = await fetch("/api/admin/staff?role=regional_manager")
      const result = await response.json()

      if (result.success) {
        setRegionalManagers(result.data || [])
      } else {
        console.error("Failed to fetch regional managers:", result.error)
      }
    } catch (error) {
      console.error("Error fetching regional managers:", error)
    }
  }

  const fetchLocations = async () => {
    try {
      const response = await fetch("/api/admin/locations")
      const result = await response.json()

      if (result.success) {
        setLocations(result.data || [])
      } else {
        console.error("Failed to fetch locations:", result.error)
      }
    } catch (error) {
      console.error("Error fetching locations:", error)
    }
  }

  const fetchRegions = async () => {
    try {
      const response = await fetch("/api/admin/regions")
      const result = await response.json()
      if (result.success) setRegions(result.data || [])
    } catch (error) {
      console.error("Error fetching regions:", error)
    }
  }

  const fetchAssignments = async () => {
    try {
      const response = await fetch("/api/admin/regional-manager-locations")
      const result = await response.json()

      if (result.success) {
        setAssignments(result.data || [])
      } else {
        console.error("Failed to fetch assignments:", result.error)
      }
    } catch (error) {
      console.error("Error fetching assignments:", error)
    }
  }

  const handleAssignLocations = async () => {
    if (!selectedManager || selectedLocations.length === 0) {
      showError("Please select a regional manager and at least one location")
      return
    }

    try {
      const response = await fetch("/api/admin/regional-manager-locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regional_manager_id: selectedManager,
          location_ids: selectedLocations
        })
      })

      const result = await response.json()

      if (result.success) {
        showSuccess(`Successfully assigned ${selectedLocations.length} locations to regional manager`)
        setIsAssignDialogOpen(false)
        setSelectedManager("")
        setSelectedLocations([])
        fetchAssignments()
      } else {
        showError(result.error || "Failed to assign locations")
      }
    } catch (error) {
      console.error("Error assigning locations:", error)
      showError("Failed to assign locations")
    }
  }

  const handleRemoveAssignment = async (assignmentId: string) => {
    if (!confirm("Are you sure you want to remove this location assignment?")) return

    try {
      const response = await fetch(`/api/admin/regional-manager-locations?assignment_id=${assignmentId}`, {
        method: "DELETE"
      })

      const result = await response.json()

      if (result.success) {
        showSuccess("Location assignment removed successfully")
        fetchAssignments()
      } else {
        showError(result.error || "Failed to remove assignment")
      }
    } catch (error) {
      console.error("Error removing assignment:", error)
      showError("Failed to remove assignment")
    }
  }

  const getManagerAssignments = (managerId: string) => {
    return assignments.filter(assignment => assignment.regional_manager_id === managerId && assignment.is_active)
  }

  const getManagerById = (id: string) => {
    return regionalManagers.find(manager => manager.id === id)
  }

  // Assign entire region to a manager
  const handleAssignRegion = async (regionalManagerId: string, regionId: string) => {
    if (!regionalManagerId || !regionId) {
      showError("Please select a regional manager and a region")
      return
    }

    try {
      const response = await fetch("/api/admin/assign-region-to-manager", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regional_manager_id: regionalManagerId, region_id: regionId })
      })
      const result = await response.json()
      if (result.success) {
        showSuccess(`Assigned ${result.inserted || 0} new locations from region to manager`)
        fetchAssignments()
      } else {
        showError(result.error || "Failed to assign region")
      }
    } catch (error) {
      console.error("Error assigning region:", error)
      showError("Failed to assign region")
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading regional manager assignments...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Regional Manager Location Assignments
              </CardTitle>
              <CardDescription>
                Assign multiple locations to regional managers for oversight
              </CardDescription>
            </div>
            <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Assign Locations
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Assign Locations to Regional Manager</DialogTitle>
                  <DialogDescription>
                    Select a regional manager and the locations they should oversee
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Regional Manager</label>
                    <Select value={selectedManager} onValueChange={setSelectedManager}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a regional manager" />
                      </SelectTrigger>
                      <SelectContent>
                        {regionalManagers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.first_name} {manager.last_name} ({manager.employee_id})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Locations</label>
                    <div className="max-h-60 overflow-y-auto border rounded-md p-4 space-y-2">
                      {locations.map((location) => (
                        <div key={location.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={location.id}
                            checked={selectedLocations.includes(location.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedLocations([...selectedLocations, location.id])
                              } else {
                                setSelectedLocations(selectedLocations.filter(id => id !== location.id))
                              }
                            }}
                          />
                          <label htmlFor={location.id} className="text-sm">
                            <div className="font-medium">{location.name}</div>
                            <div className="text-muted-foreground">{location.address}</div>
                            {location.districts && (
                              <div className="text-xs text-muted-foreground">
                                District: {location.districts.name}
                              </div>
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAssignLocations} disabled={!selectedManager || selectedLocations.length === 0}>
                    Assign Locations
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <div className="ml-3">
              <Dialog open={isRegionDialogOpen} onOpenChange={setIsRegionDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">Assign Region</Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Assign Region to Regional Manager</DialogTitle>
                    <DialogDescription>Select a regional manager and a region to assign all locations in that region.</DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Regional Manager</label>
                      <Select value={selectedManager} onValueChange={setSelectedManager}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a regional manager" />
                        </SelectTrigger>
                        <SelectContent>
                          {regionalManagers.map((manager) => (
                            <SelectItem key={manager.id} value={manager.id}>
                              {manager.first_name} {manager.last_name} ({manager.employee_id})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Region</label>
                      <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a region" />
                        </SelectTrigger>
                        <SelectContent>
                          {regions.map((r) => (
                            <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsRegionDialogOpen(false)}>Cancel</Button>
                    <Button onClick={() => {
                      handleAssignRegion(selectedManager, selectedRegion)
                      setIsRegionDialogOpen(false)
                      setSelectedRegion("")
                    }}>
                      Assign Region
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {error && (
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-6">
            {regionalManagers.map((manager) => {
              const managerAssignments = getManagerAssignments(manager.id)

              return (
                <div key={manager.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold">
                        {manager.first_name} {manager.last_name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {manager.employee_id} • {manager.email}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {managerAssignments.length} locations assigned
                    </Badge>
                  </div>

                  {managerAssignments.length > 0 ? (
                    <div className="space-y-2">
                      {managerAssignments.map((assignment) => (
                        <div key={assignment.id} className="flex items-center justify-between bg-muted/50 rounded p-3">
                          <div className="flex items-center gap-3">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">
                                {assignment.geofence_locations?.name}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {assignment.geofence_locations?.address}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Assigned: {new Date(assignment.assigned_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveAssignment(assignment.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      No locations assigned
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}