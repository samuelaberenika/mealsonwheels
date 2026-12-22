import { useState } from "react"
import { Github01Icon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"
import { Link, NavLink } from "react-router"
import { Icon } from "@/components/icon"
import { LogoMark } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { apiMode } from "@/lib/api"
import { useSession } from "@/lib/session"
import { cn } from "@/lib/utils"

const NAV = [["/register", "Register someone"], ["/track", "Track"], ["/dashboard", "Dashboard"]]

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))
  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark)
    try { localStorage.setItem("mow_theme", dark ? "light" : "dark") } catch { /* applies to this visit only */ }
    setDark(!dark)
  }
  return <Button variant="ghost" size="icon" onClick={toggle} aria-label={dark ? "Use light theme" : "Use dark theme"}><Icon icon={dark ? Sun03Icon : Moon02Icon} /></Button>
}

export function SiteHeader() {
  const { member, signOut } = useSession()
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      {apiMode && <p className="bg-plantain px-5 py-1.5 text-center text-sm font-semibold text-ink">Running on the database (API). Use Reset demo data to put the samples back.</p>}
      <div className="wrap flex flex-wrap items-center gap-x-3 md:flex-nowrap">
        <Link to="/" className="flex h-18 items-center gap-3 font-display text-xl font-bold tracking-tight sm:text-2xl"><LogoMark />MealsOnWheels</Link>
        <nav aria-label="Main" className="order-last -mx-3 flex w-[calc(100%+1.5rem)] pb-2 md:order-none md:mx-0 md:ml-auto md:w-auto md:pb-0">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn("flex h-11 items-center rounded-md px-3 text-[15px] font-medium hover:bg-muted", isActive && "bg-muted font-bold")}>{label}</NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ThemeToggle />
          {member ? <Button variant="outline" onClick={signOut}>Sign out</Button> : <Button asChild><Link to="/sign-in">Sign in</Link></Button>}
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="flex flex-col items-center gap-1 border-t px-5 py-8 text-center">
      <p className="text-[15px] text-muted-foreground">This is a demo. The people in it are made up, so please don't enter real details.</p>
      <a href="https://github.com/samuelaberenika/mealsonwheels" className="flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline"><Icon icon={Github01Icon} />Source on GitHub</a>
    </footer>
  )
}
