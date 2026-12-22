import { createContext, useContext, useState, type ReactNode } from "react"
import { MEMBERS } from "./seed"
import type { Member } from "./types"

const KEY = "mow_session"
const Session = createContext<{ member: Member | null; signIn: (id: string) => void; signOut: () => void } | null>(null)

/** Demo sign-in: you pick a person. A real version would check a password on a server. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(() => {
    try { return MEMBERS.find((m) => m.id === sessionStorage.getItem(KEY)) ?? null } catch { return null }
  })
  const save = (id: string | null) => {
    setMember(MEMBERS.find((m) => m.id === id) ?? null)
    try { if (id) sessionStorage.setItem(KEY, id); else sessionStorage.removeItem(KEY) } catch { /* lasts until the page closes */ }
  }
  return <Session.Provider value={{ member, signIn: save, signOut: () => save(null) }}>{children}</Session.Provider>
}

export const useSession = () => useContext(Session)!
