"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts"
import {
  BarChart3,
  Download,
  CalendarIcon,
  Users,
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle,
  FileSpreadsheet,
  MapPin,
  Loader2,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface AttendanceRecord {
  id: string
  check_in_time: string
  check_out_time?: string
  work_hours?: number
  status: string
  check_in_location_name?: string
  check_out_location_name?: string
  is_check_in_outside_location?: boolean
  is_check_out_outside_location?: boolean
  early_checkout_reason?: string
  user_profiles: {
    first_name: string
    last_name: string
    employee_id: string
    departments?: {
      name: string
      code: string
    }
    assigned_location?: {
      name: string
      address: string
    }
    districts?: {
      name: string
    }
  }
  check_in_location?: {
    name: string
    address: string
  }
  check_out_location?: {
    name: string
    address: string
  }
  geofence_locations?: {
    name: string
    address: string
  }
}

interface ReportSummary {
  totalRecords: number
  totalWorkHours: number
  averageWorkHours: number
  statusCounts: Record<string, number>
  departmentStats: Record<string, { count: number; totalHours: number }>
}

interface SimpleLocation {
  id: string
  name: string
  address?: string
}

interface SimpleDistrict {
  id: string
  name: string
}

interface SimpleDepartment {
  id: string
  name: string
}

interface SimpleUser {
  id: string
  first_name: string
  last_name: string
}

const COLORS = ["#4B8B3B", "#8B5CF6", "#6b7280", "#f97316", "#ea580c"]

export function AttendanceReports() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState(() => {
    const date = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    return date.toISOString().split("T")[0]
  })
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0]
  })
  const [selectedDepartment, setSelectedDepartment] = useState("all")
  const [selectedUser, setSelectedUser] = useState("all")
  const [locations, setLocations] = useState<SimpleLocation[]>([])
  const [districts, setDistricts] = useState<SimpleDistrict[]>([])
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [regionalManagerLocations, setRegionalManagerLocations] = useState<any[]>([])

  const [analyticsData, setAnalyticsData] = useState({
    dailyTrends: [],
    departmentComparison: [],
    lateArrivals: [],
    overtime: [],
    absenteeism: [],
  })

  const [departments, setDepartments] = useState<SimpleDepartment[]>([])
  const [users, setUsers] = useState<SimpleUser[]>([])

  useEffect(() => {
    // Load profile and lookup data first, then fetch the report to avoid race conditions
    const init = async () => {
      await fetchUserProfile()
      await Promise.all([fetchDepartments(), fetchUsers(), fetchLocations(), fetchDistricts()])
      await fetchReport()
    }

    init()
  }, [startDate, endDate, selectedDepartment, selectedUser, selectedLocation, selectedDistrict])

  const fetchUserProfile = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from("user_profiles")
        .select("role")
        .eq("id", user.id)
        .single()

      setUserProfile(profile)

      // If user is a regional manager, fetch their assigned locations
      if (profile?.role === "regional_manager") {
        const { data: assignments } = await supabase
          .from("regional_manager_locations")
          .select(`
            location_id,
            geofence_locations (
              id,
              name,
              address
            )
          `)
          .eq("regional_manager_id", user.id)
          .eq("is_active", true)

        setRegionalManagerLocations(assignments?.map((a: any) => a.geofence_locations).filter(Boolean) || [])
      }
    } catch (error) {
      console.error("Failed to fetch user profile:", error)
    }
  }

  const fetchReport = async () => {
    setLoading(true)
    setExportError(null)
    try {
      console.log("[v0] Fetching report with dates:", startDate, endDate)

      const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
      })

      if (selectedDepartment !== "all") params.append("department_id", selectedDepartment)
      if (selectedUser !== "all") params.append("user_id", selectedUser)
      if (selectedLocation !== "all") params.append("location_id", selectedLocation)
      if (selectedDistrict !== "all") params.append("district_id", selectedDistrict)

      console.log("[v0] API call URL:", `/api/admin/reports/attendance?${params}`)

      const response = await fetch(`/api/admin/reports/attendance?${params}`)
      const result = await response.json()

      console.log("[v0] API response:", result)

      if (result.success) {
        setRecords(result.data.records || [])
        setSummary(result.data.summary || null)
        console.log("[v0] Successfully loaded", result.data.records?.length || 0, "records")
      } else {
        console.error("[v0] API error:", result.error)
        setExportError(result.error || "Failed to fetch report data")
      }
    } catch (error) {
      console.error("[v0] Failed to fetch report:", error)
      setExportError("Failed to fetch report data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fetchDepartments = async () => {
    try {
      console.log("[v0] Fetching departments...")
      const response = await fetch("/api/admin/departments")
      const result = await response.json()
      console.log("[v0] Departments response:", result)

      if (result.success) {
        setDepartments(result.data || [])
      } else {
        console.error("[v0] Departments error:", result.error)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch departments:", error)
    }
  }

  const fetchUsers = async () => {
    try {
      console.log("[v0] Fetching users...")
      const response = await fetch("/api/admin/users")
      const result = await response.json()
      console.log("[v0] Users response:", result)

      if (result.success) {
        setUsers(result.data || [])
      } else {
        console.error("[v0] Users error:", result.error)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch users:", error)
    }
  }

  const fetchLocations = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("geofence_locations")
        .select("id, name, address")
        .eq("is_active", true)
        .order("name")

      if (error) throw error
      setLocations(data || [])
    } catch (error) {
      console.error("Failed to fetch locations:", error)
    }
  }

  const fetchDistricts = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("districts").select("id, name").eq("is_active", true).order("name")

      if (error) throw error
      setDistricts(data || [])
    } catch (error) {
      console.error("Failed to fetch districts:", error)
    }
  }

  const exportReport = async (format: "excel" | "pdf" | "csv") => {
    setExporting(true)
    setExportError(null)

    try {
      console.log(`[v0] Starting ${format} export...`)

      if (format === "csv") {
        const csvContent = [
          [
            "Date",
            "Employee ID",
            "Name",
            "Department",
            "Assigned Location",
            "Check In Time",
            "Check In Location",
            "Check In Status",
            "Check Out Time",
            "Check Out Location",
            "Check Out Status",
            "Early Checkout Reason",
            "Work Hours",
            "Status",
            "Location Status",
          ].join(","),
          ...records.map((record) =>
            [
              new Date(record.check_in_time).toLocaleDateString(),
              `"${record.user_profiles.employee_id || "N/A"}"`,
              `"${record.user_profiles.first_name} ${record.user_profiles.last_name}"`,
              `"${record.user_profiles.departments?.name || "N/A"}"`,
              `"${record.user_profiles.assigned_location?.name || "N/A"}"`,
              `"${new Date(record.check_in_time).toLocaleTimeString()}"`,
              `"${record.check_in_location?.name || record.check_in_location_name || "N/A"}"`,
              `"${record.is_check_in_outside_location ? "Outside Assigned Location" : "On-site"}"`,
              `"${record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString() : "N/A"}"`,
              `"${record.check_out_location?.name || record.check_out_location_name || "N/A"}"`,
              `"${record.is_check_out_outside_location ? "Outside Assigned Location" : "On-site"}"`,
              `"${record.early_checkout_reason || "-"}"`,
              record.work_hours?.toFixed(2) || "0",
              `"${record.status}"`,
              `"${record.is_check_in_outside_location || record.is_check_out_outside_location ? "Remote Work" : "On-site"}"`,
            ].join(","),
          ),
        ].join("\n")

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `qcc-attendance-report-${startDate}-to-${endDate}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        console.log("[v0] CSV export completed successfully")
      } else {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

        const response = await fetch("/api/admin/reports/export", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            format,
            data: records,
            summary,
            filters: {
              startDate,
              endDate,
              locationId: selectedLocation !== "all" ? selectedLocation : null,
              districtId: selectedDistrict !== "all" ? selectedDistrict : null,
              departmentId: selectedDepartment !== "all" ? selectedDepartment : null,
              userId: selectedUser !== "all" ? selectedUser : null,
              reportType: "attendance",
            },
          }),
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const errorText = await response.text()
          console.error(`[v0] Export API error:`, errorText)
          throw new Error(`Export failed: ${response.status} ${response.statusText}`)
        }

        const blob = await response.blob()
        if (blob.size === 0) {
          throw new Error("Export returned empty file")
        }

        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `qcc-attendance-report-${startDate}-to-${endDate}.${format === "excel" ? "xlsx" : "pdf"}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        console.log(`[v0] ${format} export completed successfully`)
      }
    } catch (err: unknown) {
      const error: any = err
      console.error("[v0] Export error:", error)
      if (error?.name === "AbortError") {
        setExportError("Export timed out. Please try again with a smaller date range.")
      } else {
        setExportError(`Failed to export ${format.toUpperCase()} report: ${error?.message || String(error)}`)
      }
    } finally {
      setExporting(false)
    }
  }

  const statusChartData = useMemo(
    () =>
      summary?.statusCounts
        ? Object.entries(summary.statusCounts).map(([status, count]) => ({
            name: status.charAt(0).toUpperCase() + status.slice(1),
            value: count,
          }))
        : [],
    [summary?.statusCounts],
  )

  const departmentChartData = useMemo(
    () =>
      summary?.departmentStats
        ? Object.entries(summary.departmentStats).map(([dept, stats]) => ({
            name: dept,
            count: stats.count,
            hours: stats.totalHours,
          }))
        : [],
    [summary?.departmentStats],
  )

  const filteredRecords = useMemo(() => {
    let filtered = records

    if (selectedDepartment !== "all") {
      filtered = filtered.filter((r) => r.user_profiles?.departments?.name === selectedDepartment)
    }

    if (selectedUser !== "all") {
      filtered = filtered.filter((r) => r.user_profiles?.employee_id === selectedUser)
    }

    if (selectedLocation !== "all") {
      filtered = filtered.filter(
        (r) => r.check_in_location?.name === selectedLocation || r.check_out_location?.name === selectedLocation,
      )
    }

    if (selectedDistrict !== "all") {
      filtered = filtered.filter((r) => r.user_profiles?.districts?.name === selectedDistrict)
    }

    return filtered
  }, [records, selectedDepartment, selectedUser, selectedLocation, selectedDistrict])

  const presentCount = useMemo(() => records.filter((r) => r.status === "present" || r.check_in_time).length, [records])

  const setQuickDate = (preset: "today" | "week" | "month" | "quarter") => {
    const today = new Date()
    const todayStr = today.toISOString().split("T")[0]

    switch (preset) {
      case "today":
        setStartDate(todayStr)
        setEndDate(todayStr)
        break
      case "week":
        const weekStart = new Date(today)
        weekStart.setDate(today.getDate() - today.getDay())
        setStartDate(weekStart.toISOString().split("T")[0])
        setEndDate(todayStr)
        break
      case "month":
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
        setStartDate(monthStart.toISOString().split("T")[0])
        setEndDate(todayStr)
        break
      case "quarter":
        const quarterStart = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1)
        setStartDate(quarterStart.toISOString().split("T")[0])
        setEndDate(todayStr)
        break
    }
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Filters */}
      <Card className="bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white border-green-500/30 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <BarChart3 className="h-5 w-5 text-green-100" />
            Advanced Attendance Analytics & Export
          </CardTitle>
          <CardDescription className="text-green-100">
            Comprehensive attendance reports with location and district filtering, plus Excel/PDF export
          </CardDescription>
        </CardHeader>
        <CardContent>
          {exportError && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{exportError}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 md:grid-cols-7">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {(userProfile?.role === "regional_manager" ? regionalManagerLocations : locations).map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="district">District</Label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                <SelectTrigger>
                  <SelectValue placeholder="All Districts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Districts</SelectItem>
                  {districts.map((district) => (
                    <SelectItem key={district.id} value={district.id}>
                      {district.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="department">Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="user">Employee</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger>
                  <SelectValue placeholder="All Employees" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.first_name} {user.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Actions</Label>
              <div className="flex gap-1">
                <Button onClick={fetchReport} size="sm" className="flex-1" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-1 h-3 w-3" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t">
            <Label>Quick Date Selection</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              <Button size="sm" variant="outline" onClick={() => setQuickDate("today")}>
                Today
              </Button>
              <Button size="sm" variant="outline" onClick={() => setQuickDate("week")}>
                This Week
              </Button>
              <Button size="sm" variant="outline" onClick={() => setQuickDate("month")}>
                This Month
              </Button>
              <Button size="sm" variant="outline" onClick={() => setQuickDate("quarter")}>
                This Quarter
              </Button>
            </div>
          </div>

          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Button
              onClick={() => exportReport("excel")}
              variant="outline"
              disabled={exporting || records.length === 0 || loading}
              className="bg-green-600 hover:bg-green-700 text-white border-green-500/30 hover:border-green-400/50"
            >
              {exporting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="mr-2 h-4 w-4" />
              )}
              {exporting ? "Exporting..." : "Export Excel"}
            </Button>
            <Button
              onClick={() => exportReport("csv")}
              variant="outline"
              disabled={exporting || records.length === 0 || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white border-blue-500/30 hover:border-blue-400/50"
            >
              {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>

          {!loading && records.length === 0 && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                No attendance records found for the selected criteria. Try adjusting your filters or date range.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {summary && (
        <div className="grid gap-4 md:grid-cols-6">
          <Card className="bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white border-green-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Locations</CardTitle>
              <MapPin className="h-4 w-4 text-green-100" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{locations.length}</div>
              <p className="text-xs text-green-100">Active locations</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white border-green-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Total Records</CardTitle>
              <FileText className="h-4 w-4 text-green-100" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{summary.totalRecords}</div>
              <p className="text-xs text-green-100">Attendance entries</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white border-orange-400/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Quick Select</CardTitle>
              <CalendarIcon className="h-4 w-4 text-orange-100" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs h-6 text-white hover:bg-white/20"
                  onClick={() => setQuickDate("today")}
                >
                  Today
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs h-6 text-white hover:bg-white/20"
                  onClick={() => setQuickDate("week")}
                >
                  This Week
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs h-6 text-white hover:bg-white/20"
                  onClick={() => setQuickDate("month")}
                >
                  This Month
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white border-green-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Present</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-100" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{presentCount}</div>
              <p className="text-xs text-green-100">On time arrivals</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-600 via-orange-700 to-orange-800 text-white border-orange-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Late</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-100" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{summary.statusCounts.late || 0}</div>
              <p className="text-xs text-orange-100">Late arrivals</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white border-blue-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Total Hours</CardTitle>
              <Clock className="h-4 w-4 text-blue-100" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{Math.round(summary.totalWorkHours)}</div>
              <p className="text-xs text-blue-100">Work hours logged</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 text-white border-indigo-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Departments</CardTitle>
              <Users className="h-4 w-4 text-indigo-100" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{Object.keys(summary.departmentStats).length}</div>
              <p className="text-xs text-indigo-100">Active departments</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Attendance by Department</CardTitle>
                <CardDescription>Total attendance records per department</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4B8B3B" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Distribution</CardTitle>
                <CardDescription>Breakdown of attendance statuses</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Daily Attendance Trend</CardTitle>
                <CardDescription>Attendance patterns over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={departmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#4B8B3B" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Work Hours Distribution</CardTitle>
                <CardDescription>Average work hours by department</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={departmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="hours" stroke="#ea580c" fill="#ea580c" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Department Performance</CardTitle>
              <CardDescription>Detailed breakdown by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(summary?.departmentStats || {}).map(([dept, stats]) => (
                  <div key={dept} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{dept}</h4>
                      <p className="text-sm text-muted-foreground">{stats.count} attendance records</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{Math.round(stats.totalHours)}h</div>
                      <p className="text-sm text-muted-foreground">Total hours</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Attendance Records</CardTitle>
              <CardDescription>
                Complete attendance entries for the selected period with location tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Check In</TableHead>
                      <TableHead>Check In Location</TableHead>
                      <TableHead>Check Out</TableHead>
                      <TableHead>Check Out Location</TableHead>
                      <TableHead>Early Checkout Reason</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={11} className="text-center py-8">
                          Loading records...
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={11} className="text-center py-8">
                          No records found for the selected period
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{new Date(record.check_in_time).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {record.user_profiles.first_name} {record.user_profiles.last_name}
                              </div>
                              <div className="text-sm text-muted-foreground">{record.user_profiles.employee_id}</div>
                              {record.user_profiles.assigned_location && (
                                <div className="text-xs text-blue-600">
                                  Assigned: {record.user_profiles.assigned_location.name}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{record.user_profiles.departments?.name || "N/A"}</TableCell>
                          <TableCell>{new Date(record.check_in_time).toLocaleTimeString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span>{record.check_in_location?.name || record.check_in_location_name || "N/A"}</span>
                              {record.is_check_in_outside_location && (
                                <Badge variant="outline" className="text-orange-600 border-orange-300 bg-orange-50">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  Outside
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString() : "N/A"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span>{record.check_out_location?.name || record.check_out_location_name || "N/A"}</span>
                              {record.is_check_out_outside_location && (
                                <Badge variant="outline" className="text-orange-600 border-orange-300 bg-orange-50">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  Outside
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {record.early_checkout_reason ? (
                              <div className="max-w-xs">
                                <Badge
                                  variant="outline"
                                  className="text-orange-600 border-orange-300 bg-orange-50 mb-1"
                                >
                                  Early Checkout
                                </Badge>
                                <p className="text-sm text-muted-foreground">{record.early_checkout_reason}</p>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>{record.work_hours?.toFixed(2) || "0"}</TableCell>
                          <TableCell>
                            <Badge variant={record.status === "present" ? "default" : "secondary"}>
                              {record.status.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {record.is_check_in_outside_location || record.is_check_out_outside_location ? (
                              <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Remote Work
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                On-site
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              {records.length > 50 && (
                <p className="text-sm text-muted-foreground mt-4">
                  Showing first 50 records. Export CSV for complete data.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
