import { Navigate, useSearchParams } from "react-router"
import { People } from "@/components/people"
import { MEMBERS } from "@/lib/seed"
import { useSession } from "@/lib/session"

const PATHS = ["/register", "/dashboard"]

export default function SignIn() {
  const { member, signIn } = useSession()
  const next = useSearchParams()[0].get("next") ?? ""
  if (member) return <Navigate to={PATHS.includes(next) ? next : "/dashboard"} replace />
  return (
    <div className="grid lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-2">
      <div className="flex h-64 items-end justify-center bg-leaf px-6 pt-8 lg:h-auto lg:pt-20"><People n={3} className="h-full max-h-[38rem]" /></div>
      <div className="wrap flex flex-col justify-center py-14">
        <h1 className="text-5xl md:text-6xl">Who are you today?</h1>
        <p className="mt-4 max-w-[46ch] text-lg text-muted-foreground">This demo has no passwords. Pick someone to see what they can do.</p>
        <div className="mt-8 grid max-w-xl gap-3">
          {MEMBERS.map((m) => (
            <button key={m.id} type="button" onClick={() => signIn(m.id)} className="press rounded-lg border border-input bg-card px-5 py-4 text-left hover:border-foreground hover:bg-muted">
              <span className="block text-xl font-bold">{m.name}</span>
              <span className="text-muted-foreground">{m.role === "admin" ? "Admin. Reviews every application and partner." : "Member. Registers people and follows their applications."}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
