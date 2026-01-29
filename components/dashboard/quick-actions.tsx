"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, QrCode, Calendar, Zap, ArrowRight } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  const actions = [
    {
      title: "Check In/Out",
      description: "Record your daily attendance with location verification",
      href: "/dashboard/attendance",
      icon: Clock,
      gradient: "from-green-700 via-green-800 to-green-900",
      hoverGradient: "hover:from-green-800 hover:via-green-900 hover:to-black",
      border: "border-green-600/50 hover:border-green-500/70",
      iconBg: "bg-orange-500/20",
      iconColor: "text-orange-300",
      textColor: "text-orange-200",
    },
    {
      title: "View Schedule",
      description: "Check upcoming events and important dates",
      href: "/dashboard/schedule",
      icon: Calendar,
      gradient: "from-green-700 via-green-800 to-green-900",
      hoverGradient: "hover:from-green-800 hover:via-green-900 hover:to-black",
      border: "border-green-600/50 hover:border-green-500/70",
      iconBg: "bg-orange-500/20",
      iconColor: "text-orange-300",
      textColor: "text-orange-200",
    },
  ]

  return (
    <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-green-800 via-green-900 to-black text-orange-200 backdrop-blur-sm border-green-600/50">
      <CardHeader className="pb-6">
        <CardTitle className="text-xl font-heading font-bold flex items-center gap-3">
          <div className="p-2 bg-orange-500/20 rounded-xl shadow-sm">
            <Zap className="h-5 w-5 text-orange-300" />
          </div>
          Quick Actions
        </CardTitle>
        <CardDescription className="text-base font-medium text-orange-200/80">
          Common tasks and shortcuts for daily operations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.href}
              asChild
              className={`h-auto w-full flex items-center gap-6 p-6 bg-gradient-to-r ${action.gradient} ${action.hoverGradient} border ${action.border} transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] touch-manipulation group relative overflow-hidden text-orange-200`}
              variant="outline"
            >
              <Link href={action.href}>
                <div
                  className={`flex-shrink-0 p-4 ${action.iconBg} rounded-2xl shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:scale-110`}
                >
                  <Icon
                    className={`h-6 w-6 ${action.iconColor} transition-transform duration-300 group-hover:rotate-3`}
                  />
                </div>

                <div className="flex-1 text-left space-y-1">
                  <div className={`font-bold ${action.textColor} text-lg flex items-center gap-2`}>
                    {action.title}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-1 text-orange-300" />
                  </div>
                  <div className={`text-sm ${action.textColor}/80 font-medium leading-relaxed`}>{action.description}</div>
                </div>

                <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            </Button>
          )
        })}
      </CardContent>
    </Card>
  )
}
