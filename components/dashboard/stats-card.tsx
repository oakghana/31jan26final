import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  variant?: "default" | "success" | "warning" | "error"
  trend?: {
    value: number
    isPositive: boolean
  }
}

export function StatsCard({ title, value, description, icon: Icon, variant = "default", trend }: StatsCardProps) {
  const variantStyles = {
    default: "bg-gradient-to-br from-orange-600 via-orange-700 to-orange-800 text-white border-orange-500/30 hover:border-orange-400/50",
    success: "bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white border-green-500/30 hover:border-green-400/50",
    warning: "bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white border-orange-400/30 hover:border-orange-300/50",
    error: "bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white border-red-500/30 hover:border-red-400/50",
  }

  const iconStyles = {
    default: "text-orange-100",
    success: "text-green-100",
    warning: "text-orange-100",
    error: "text-red-100",
  }

  const iconBgStyles = {
    default: "bg-orange-500/20",
    success: "bg-green-500/20",
    warning: "bg-orange-400/20",
    error: "bg-red-500/20",
  }

  return (
    <Card
      className={`shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] border backdrop-blur-sm ${variantStyles[variant]} group cursor-pointer`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-white/90 tracking-wide uppercase">{title}</CardTitle>
        <div
          className={`p-3 rounded-xl shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:scale-110 ${iconBgStyles[variant]}`}
        >
          <Icon className={`h-5 w-5 transition-all duration-300 ${iconStyles[variant]}`} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-3xl font-heading font-bold text-white tracking-tight transition-all duration-300 group-hover:scale-105">
          {value}
        </div>
        {description && <p className="text-sm text-white/80 font-medium leading-relaxed">{description}</p>}
        {trend && (
          <div
            className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-300 ${
              trend.isPositive
                ? "text-white bg-white/20 border border-white/30"
                : "text-red-200 bg-red-500/20 border border-red-400/30"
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
