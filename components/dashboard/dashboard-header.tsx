import { ThemeToggle } from "../theme/theme-toggle"

export function DashboardHeader() {
  return (
    <div className="flex items-center justify-end w-full p-2">
      <ThemeToggle />
    </div>
  )
}
