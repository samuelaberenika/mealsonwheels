import { useEffect, type ReactNode } from "react"
import { Link, Navigate, Route, Routes, useLocation } from "react-router"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { Button } from "@/components/ui/button"
import { SessionProvider, useSession } from "@/lib/session"
import Dashboard from "@/pages/dashboard"
import Home from "@/pages/home"
import Register from "@/pages/register"
import SignIn from "@/pages/sign-in"
import Track from "@/pages/track"

const TITLES: Record<string, string> = { "/": "MealsOnWheels: daily meals for people in Lagos who need them", "/register": "Register someone | MealsOnWheels", "/track": "Track an application | MealsOnWheels", "/dashboard": "Dashboard | MealsOnWheels", "/sign-in": "Sign in | MealsOnWheels" }

function Members({ children }: { children: ReactNode }) {
  const { member } = useSession()
  const { pathname } = useLocation()
  return member ? children : <Navigate to={`/sign-in?next=${pathname}`} replace />
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { document.title = TITLES[pathname] ?? "Page not found | MealsOnWheels"; window.scrollTo(0, 0) }, [pathname])
  return (
    <SessionProvider>
      <SiteHeader />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/track" element={<Track />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/register" element={<Members><Register /></Members>} />
          <Route path="/dashboard" element={<Members><Dashboard /></Members>} />
          <Route path="*" element={<div className="wrap py-28"><h1 className="mb-8 text-5xl">This page doesn't exist</h1><Button asChild size="lg"><Link to="/">Go to the home page</Link></Button></div>} />
        </Routes>
      </main>
      <SiteFooter />
    </SessionProvider>
  )
}
