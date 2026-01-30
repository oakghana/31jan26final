import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  variant?: "default" | "success" | "warning" | "error" | "destructive"
  trend?: {
    value: number
    isPositive: boolean
  }
}

export function StatsCard({ title, value, description, icon: Icon, variant = "default", trend }: StatsCardProps) {
  const variantStyles = {
    default: "bg-gradient-to-br from-green-800 via-green-900 to-black text-orange-200 border-green-600/50 hover:border-green-500/70",
    success: "bg-gradient-to-br from-green-800 via-green-900 to-black text-orange-200 border-green-600/50 hover:border-green-500/70",
    warning: "bg-gradient-to-br from-green-800 via-green-900 to-black text-orange-200 border-green-600/50 hover:border-green-500/70",
    error: "bg-gradient-to-br from-green-800 via-green-900 to-black text-orange-200 border-green-600/50 hover:border-green-500/70",
    destructive: "bg-gradient-to-br from-green-800 via-green-900 to-black text-orange-200 border-green-600/50 hover:border-green-500/70",
  }

  const iconStyles = {
    default: "text-orange-300",
    success: "text-orange-300",
    warning: "text-orange-300",
    error: "text-orange-300",
    destructive: "text-orange-300",
  }

  const iconBgStyles = {
    default: "bg-orange-500/20",
    success: "bg-orange-500/20",
    warning: "bg-orange-500/20",
    error: "bg-orange-500/20",
    destructive: "bg-orange-500/20",
  }

  return (
    <Card
      className={`shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] border backdrop-blur-sm ${variantStyles[variant]} group cursor-pointer`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-orange-200/90 tracking-wide uppercase">{title}</CardTitle>
        <div
          className={`p-3 rounded-xl shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:scale-110 ${iconBgStyles[variant]}`}
        >
          <Icon className={`h-5 w-5 transition-all duration-300 ${iconStyles[variant]}`} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-3xl font-heading font-bold text-orange-200 tracking-tight transition-all duration-300 group-hover:scale-105">
          {value}
        </div>
        {description && <p className="text-sm text-orange-200/80 font-medium leading-relaxed">{description}</p>}
        {trend && (
          <div
            className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-300 ${
              trend.isPositive
                ? "text-orange-200 bg-orange-500/20 border border-orange-400/30"
                : "text-orange-300 bg-red-500/20 border border-red-400/30"
            }`}
          >
            {trend.isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>
              {trend.isPositive ? "+" : ""}
              {trend.value}% from last month
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
