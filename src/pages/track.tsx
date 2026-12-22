import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { People } from "@/components/people"
import { StatusBadge } from "@/components/status-badge"
import { TrackForm } from "@/components/track-form"
import { repository, tidyCode } from "@/lib/repository"
import { DURATION, FREQUENCY, MEAL, type Beneficiary, type Status } from "@/lib/types"
import { cn } from "@/lib/utils"

const NEXT: Record<Status, string> = {
  pending: "The society is reading this application. There is nothing you need to do.",
  approved: "Food support has been agreed. The member who registered you will arrange the first delivery.",
  rejected: "Support wasn't agreed this time. Please speak to the member who registered you. You can be registered again if things change.",
}
const SAMPLES = [["MOW-7K4P2X", "approved"], ["MOW-Q9R3TM", "waiting"], ["MOW-D2V5YA", "not approved"]]
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

export default function Track() {
  const code = useSearchParams()[0].get("code") ?? ""
  const [found, setFound] = useState<Beneficiary | null | undefined>()
  useEffect(() => {
    let live = true
    setFound(undefined)
    if (code) repository.findByCode(code).then((r) => live && setFound(r))
    return () => { live = false }
  }, [code])

  return (
    <div className="wrap grid gap-10 py-12 lg:grid-cols-[1.3fr_1fr] lg:py-16">
      <div>
        <h1 className="text-5xl md:text-7xl">Track an application</h1>
        <div className="mt-8"><TrackForm key={code} initial={code} /></div>
        <div aria-live="polite">
          {found && (
            <section className="mt-8 rounded-xl border bg-card p-6 md:p-8">
              {/* Anyone holding the code can see this, so no surname, address or reason. */}
              <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-3xl">{found.fullName.split(" ")[0]}'s application</h2><StatusBadge status={found.status} /></div>
              <p className="mt-3 max-w-[56ch] text-lg">{NEXT[found.status]}</p>
              <ol className="mt-7 grid gap-5 sm:grid-cols-3">
                {[["Registered", day(found.createdAt), true], ["Reviewed", found.reviewedAt ? day(found.reviewedAt) : "Not yet", !!found.reviewedAt], ["Support agreed", found.status === "approved" ? "Yes" : found.status === "rejected" ? "No" : "Not yet", found.status === "approved"]].map(([a, b, on]) => (
                  <li key={a as string} className={cn("border-t-4 pt-3", on && "border-good")}><p className="font-bold">{a}</p><p className="text-muted-foreground">{b}</p></li>
                ))}
              </ol>
              {found.status !== "rejected" && <p className="mt-7 text-muted-foreground">{found.status === "approved" ? "Agreed" : "Requested"}: {MEAL[found.mealType].label.toLowerCase()}, {FREQUENCY[found.frequency].toLowerCase()}, for {DURATION[found.duration].replace(" (longest)", "")}.</p>}
            </section>
          )}
          {found === null && <section className="mt-8 rounded-xl bg-bad-soft p-6 text-bad"><h2 className="text-2xl">No application has the code {tidyCode(code)}</h2><p className="mt-2">Check each letter. In this demo, a new code only works in the browser where it was made.</p></section>}
        </div>
        <p className="mt-8 text-muted-foreground">Try a sample: {SAMPLES.map(([c, s], i) => <span key={c}>{i > 0 && ", "}<Link to={`/track?code=${c}`} className="font-semibold text-foreground underline underline-offset-4">{c}</Link> ({s})</span>)}</p>
      </div>
      <div className="hidden h-[32rem] items-end justify-center self-start rounded-xl bg-plantain px-6 pt-8 lg:flex"><People n={1} className="h-full" /></div>
    </div>
  )
}
