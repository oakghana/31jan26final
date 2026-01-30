"use client"
import React, { useEffect } from "react"
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps, useTheme } from "next-themes"

function AutoThemeManager() {
  const { setTheme } = useTheme()

  useEffect(() => {
    if (typeof window === "undefined") return

    // If user explicitly set a theme, respect it
    const userPref = localStorage.getItem("theme") || localStorage.getItem("qcc-theme")
    if (userPref) return

    // Apply system preference if available
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)")
    if (mq && mq.matches) {
      setTheme("dark")
    } else {
      // Fallback to time-based: day = 07:00-18:59, night otherwise
      const hour = new Date().getHours()
      const isDay = hour >= 7 && hour < 19
      setTheme(isDay ? "light" : "dark")
    }

    const onSystemChange = (e: MediaQueryListEvent | MediaQueryList) => {
      // If user preference exists, don't override
      const user = localStorage.getItem("theme") || localStorage.getItem("qcc-theme")
      if (user) return
      const prefersDark = (e as any).matches
      setTheme(prefersDark ? "dark" : "light")
    }

    if (mq) {
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onSystemChange)
      else mq.addListener(onSystemChange as any)
    }

    // Schedule next automatic switch at 07:00 or 19:00
    let timer = 0 as unknown as number
    const scheduleNext = () => {
      const now = new Date()
      const hour = now.getHours()
      const isDay = hour >= 7 && hour < 19
      let next = new Date(now)
      if (isDay) {
        next.setHours(19, 0, 5, 0)
      } else {
        // if before 7am, set to today 7am; if after 19, set to next day 7am
        if (hour < 7) next.setHours(7, 0, 5, 0)
        else next.setDate(next.getDate() + 1), next.setHours(7, 0, 5, 0)
      }
      const ms = next.getTime() - now.getTime()
      timer = window.setTimeout(() => {
        const h = new Date().getHours()
        setTheme(h >= 7 && h < 19 ? "light" : "dark")
        scheduleNext()
      }, ms)
    }

    scheduleNext()

    return () => {
      if (mq) {
        if (typeof mq.removeEventListener === "function") mq.removeEventListener("change", onSystemChange)
        else mq.removeListener(onSystemChange as any)
      }
      clearTimeout(timer)
    }
  }, [setTheme])

  return null
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // next-themes' types can be strict about `children` in some setups; cast to any
  const NextThemesProviderAny = NextThemesProvider as unknown as any
  return (
    <NextThemesProviderAny attribute="class" defaultTheme="system" enableSystem>
      <AutoThemeManager />
      {children}
    </NextThemesProviderAny>
  )
}

export default ThemeProvider
