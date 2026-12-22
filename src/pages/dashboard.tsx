import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { People } from "@/components/people"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { repository } from "@/lib/repository"
import { MEMBERS } from "@/lib/seed"
import { useSession } from "@/lib/session"
import { CATEGORY, DURATION, FREQUENCY, MEAL, STATUS, type Beneficiary, type Partner, type Status } from "@/lib/types"
import { cn } from "@/lib/utils"

const TILE: Record<Status, string> = { pending: "bg-plantain text-ink", approved: "bg-leaf text-rice", rejected: "bg-tomato text-white" }
const TYPE = { vendor: "Food vendor", grocery: "Grocery store", logistics: "Delivery" }

function Detail({ b, admin, onReview, onClose }: { b: Beneficiary; admin: boolean; onReview: (s: Status, reason?: string) => Promise<void>; onClose: () => void }) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState("")
  const rows = [["Code", b.code], ["Age", String(b.age)], ["Phone", b.phone], ["Address", b.address], ["Reason", CATEGORY[b.category]], ["Food", `${MEAL[b.mealType].label}, ${FREQUENCY[b.frequency].toLowerCase()}`], ["Length", DURATION[b.duration]], ["Registered by", MEMBERS.find((m) => m.id === b.registeredBy)?.name ?? "Unknown"], ["Notes", b.notes || "None"]]
  if (b.reason) rows.push(["Why not", b.reason])
  return (
    <section className="self-start rounded-xl border bg-card p-6 lg:sticky lg:top-24" aria-label={`Details for ${b.fullName}`}>
      <div className="flex items-start justify-between gap-3"><h2 className="text-3xl">{b.fullName}</h2><Button variant="ghost" onClick={onClose}>Close</Button></div>
      <div className="mt-2"><StatusBadge status={b.status} /></div>
      <dl className="mt-5 border-t">{rows.map(([k, v]) => <div key={k} className="flex gap-4 border-b py-2.5"><dt className="w-28 shrink-0 text-muted-foreground">{k}</dt><dd className="min-w-0 font-medium break-words">{v}</dd></div>)}</dl>
      {admin && (b.status !== "pending"
        ? <Button className="mt-5" variant="outline" onClick={() => onReview("pending")}>Move back to waiting</Button>
        : rejecting
          ? <form className="mt-5" onSubmit={(e) => { e.preventDefault(); if (reason.trim()) void onReview("rejected", reason) }}>
              <label className="font-semibold">Why isn't this approved?<textarea autoFocus required className="field mt-1.5 min-h-24 font-normal" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
              <div className="mt-3 flex gap-3"><Button type="submit" disabled={!reason.trim()}>Save decision</Button><Button type="button" variant="outline" onClick={() => setRejecting(false)}>Cancel</Button></div>
            </form>
          : <div className="mt-5 flex gap-3"><Button onClick={() => onReview("approved")}>Approve</Button><Button variant="outline" onClick={() => setRejecting(true)}>Don't approve</Button></div>)}
    </section>
  )
}

export default function Dashboard() {
  const { member } = useSession()
  const admin = member?.role === "admin"
  const [all, setAll] = useState<Beneficiary[] | null>(null)
  const [partners, setPartners] = useState<Partner[]>([])
  const [filter, setFilter] = useState<Status | "all">("all")
  const [query, setQuery] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => { setAll(await repository.beneficiaries()); setPartners(await repository.partners()) }, [])
  useEffect(() => { void load() }, [load])
  const run = async (action: Promise<void>) => { try { await action; setError(""); await load() } catch { setError("That change couldn't be saved. Check your connection and try again.") } }

  if (!all) return <div className="wrap py-24 text-center text-lg text-muted-foreground" aria-busy="true">Loading applications…</div>
  const mine = admin ? all : all.filter((b) => b.registeredBy === member!.id)
  const q = query.trim().toLowerCase()
  const shown = mine.filter((b) => (filter === "all" || b.status === filter) && `${b.fullName} ${b.code} ${b.address}`.toLowerCase().includes(q))
  const open = mine.find((b) => b.id === openId)

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-5xl md:text-6xl">{admin ? "Applications" : "Your applications"}</h1><p className="mt-2 text-muted-foreground">Signed in as {member!.name}</p></div>
        <Button asChild size="lg"><Link to="/register">Register someone</Link></Button>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(filter === s ? "all" : s)} className={cn("press rounded-xl p-5 text-left", TILE[s], filter !== "all" && filter !== s && "opacity-60")}>
            <span className="block font-display text-5xl font-bold tabular-nums">{mine.filter((b) => b.status === s).length}</span><span className="font-semibold">{STATUS[s]}</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-5 font-semibold text-bad">{error}</p>}

      <div className={cn("mt-8 grid gap-6", open && "lg:grid-cols-[1fr_28rem]")}>
        {open && <div className="lg:order-last"><Detail key={open.id} b={open} admin={admin} onClose={() => setOpenId(null)} onReview={(s, r) => run(repository.review(open.id, s, r))} /></div>}
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <input type="search" aria-label="Search by name, code or area" placeholder="Search by name, code or area" className="field sm:max-w-sm" value={query} onChange={(e) => setQuery(e.target.value)} />
            {filter !== "all" && <Button variant="ghost" onClick={() => setFilter("all")}>Show all</Button>}
          </div>
          {shown.length ? <ul className="border-t">
            {shown.map((b) => (
              <li key={b.id} className="border-b">
                <button type="button" aria-expanded={b.id === openId} onClick={() => { setOpenId(b.id); if (innerWidth < 1024) window.scrollTo({ top: 300 }) }} className={cn("flex w-full flex-wrap items-center gap-x-6 gap-y-1.5 px-3 py-4 text-left hover:bg-muted", b.id === openId && "bg-muted")}>
                  <span className="min-w-44 flex-1"><span className="block text-lg font-bold">{b.fullName}</span><span className="text-muted-foreground">{CATEGORY[b.category]}, {b.address}</span></span>
                  <span className="hidden w-40 text-muted-foreground xl:block">{MEAL[b.mealType].label}</span>
                  <StatusBadge status={b.status} />
                </button>
              </li>
            ))}
          </ul> : <div className="flex flex-col items-center gap-5 rounded-xl bg-muted p-8 text-center"><People n={2} className="h-52" /><p className="text-xl font-semibold">{q || filter !== "all" ? "Nothing matches that" : "You haven't registered anyone yet"}</p></div>}
        </div>
      </div>

      {admin && <section className="mt-16">
        <h2 className="text-4xl">Partners</h2>
        <ul className="mt-5 border-t">
          {partners.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-3 py-4">
              <span className="min-w-44 flex-1"><span className="block text-lg font-bold">{p.name}</span><span className="text-muted-foreground">{TYPE[p.type]}, {p.address}. Contact: {p.contact}</span></span>
              <StatusBadge status={p.status} />
              {p.status === "pending"
                ? <span className="flex gap-2"><Button onClick={() => run(repository.reviewPartner(p.id, "approved"))}>Approve</Button><Button variant="outline" onClick={() => run(repository.reviewPartner(p.id, "rejected"))}>Don't approve</Button></span>
                : <Button variant="outline" onClick={() => run(repository.reviewPartner(p.id, "pending"))}>Move back to waiting</Button>}
            </li>
          ))}
        </ul>
      </section>}
      {admin && <Button variant="ghost" className="mt-12" onClick={() => { setOpenId(null); void run(repository.reset()) }}>Reset demo data</Button>}
    </div>
  )
}
