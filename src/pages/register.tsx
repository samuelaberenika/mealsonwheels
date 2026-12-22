import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "react-router"
import { People } from "@/components/people"
import { Button } from "@/components/ui/button"
import { repository } from "@/lib/repository"
import { useSession } from "@/lib/session"
import { CATEGORY, DURATION, FREQUENCY, MEAL, type Beneficiary, type Category, type Draft, type Duration, type Frequency, type MealType } from "@/lib/types"
import { cn } from "@/lib/utils"

const EMPTY: Draft = { fullName: "", age: "", phone: "", gender: "", address: "", notes: "", category: "", mealType: "", frequency: "", duration: "" }
const STEPS = ["Person", "Need", "Meals", "Check"]
const CHECKS = ["They can't provide enough food for themselves or their family right now.", "I have visited or spoken with them and checked their situation.", "The details here are correct as far as I know."]

function Choice({ on, onClick, title, text }: { on: boolean; onClick: () => void; title: string; text?: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("press min-h-14 rounded-lg border border-input bg-card px-4 py-3 text-left hover:border-foreground", on && "border-ink bg-plantain text-ink")}>
      <span className="font-bold">{title}</span>{text && <span className="block text-[15px]">{text}</span>}
    </button>
  )
}
const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block font-semibold [&>*]:mt-1.5 [&>*]:font-normal">{label}{children}</label>

function problem(step: number, d: Draft, checks: boolean[]): string {
  if (step === 0) {
    if (!d.fullName.trim()) return "Add their full name."
    const age = Number(d.age)
    if (!d.age || !Number.isInteger(age) || age < 0 || age > 120) return "Add an age between 0 and 120."
    if (!d.address.trim()) return "Add the area or address where food should go."
  }
  if (step === 1) {
    if (!d.category) return "Choose the main reason they need support."
    if (checks.includes(false)) return "Tick all three statements to continue."
  }
  if (step === 2 && (!d.mealType || !d.frequency || !d.duration)) return "Choose a meal type, how often and for how long."
  return ""
}

export default function Register() {
  const { member } = useSession()
  const [d, setD] = useState(EMPTY)
  const [checks, setChecks] = useState([false, false, false])
  const [step, setStep] = useState(0)
  const [error, setError] = useState("")
  const [done, setDone] = useState<Beneficiary | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  const set = (change: Partial<Draft>) => { setD({ ...d, ...change }); setError("") }

  useEffect(() => {
    if (first.current) { first.current = false; return }
    heading.current?.focus()
    window.scrollTo(0, 0)
  }, [step, done])

  const next = async () => {
    const p = problem(step, d, checks)
    if (p) return setError(p)
    if (step < 3) return setStep(step + 1)
    try { setDone(await repository.register(d, member!.id)) } catch { setError("This couldn't be saved. Check that your browser allows storage, then try again.") }
  }
  const restart = () => { setD(EMPTY); setChecks([false, false, false]); setStep(0); setDone(null) }

  if (done) return (
    <div className="wrap grid items-center gap-10 py-12 lg:grid-cols-2">
      <div>
        <h1 ref={heading} tabIndex={-1} className="text-5xl outline-none md:text-6xl">{done.fullName.split(" ")[0]} is registered</h1>
        <p className="mt-4 text-lg">Give them this code so they can follow the application:</p>
        <p className="mt-5 w-fit rounded-lg bg-plantain px-6 py-4 font-display text-4xl font-bold tracking-wide text-ink md:text-5xl">{done.code}</p>
        <p className="mt-4 text-muted-foreground">In this demo the code only works in this browser.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link to={`/track?code=${done.code}`}>See what they'll see</Link></Button>
          <Button size="lg" variant="outline" onClick={restart}>Register another</Button>
        </div>
      </div>
      <div className="flex h-96 items-end justify-center rounded-xl bg-leaf px-6 pt-8"><People n={4} className="h-full" /></div>
    </div>
  )

  return (
    <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_26rem]">
      <form noValidate onSubmit={(e) => { e.preventDefault(); void next() }}>
        <ol className="flex gap-2" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className={cn("flex-1 border-t-4 pt-2 text-[15px] text-muted-foreground", i <= step && "border-primary", i === step && "font-bold text-foreground")}>{s}</li>)}
        </ol>
        <h1 ref={heading} tabIndex={-1} className="mt-9 mb-7 text-4xl outline-none md:text-6xl">{["Who needs support?", "Why do they need it?", "What food would help?", "Check the details"][step]}</h1>

        {step === 0 && <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name"><input className="field" value={d.fullName} onChange={(e) => set({ fullName: e.target.value })} /></Field>
          <Field label="Age"><input className="field" inputMode="numeric" value={d.age} onChange={(e) => set({ age: e.target.value })} /></Field>
          <Field label="Phone (if they have one)"><input className="field" type="tel" value={d.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
          <Field label="Gender (optional)"><select className="field" value={d.gender} onChange={(e) => set({ gender: e.target.value })}><option value="">Not given</option><option>Female</option><option>Male</option></select></Field>
          <div className="sm:col-span-2"><Field label="Address"><input className="field" value={d.address} onChange={(e) => set({ address: e.target.value })} /></Field></div>
          <div className="sm:col-span-2"><Field label="Anything the reviewers should know (optional)"><textarea className="field min-h-28" value={d.notes} onChange={(e) => set({ notes: e.target.value })} /></Field></div>
        </div>}

        {step === 1 && <>
          <div className="grid gap-2.5 sm:grid-cols-2">{(Object.keys(CATEGORY) as Category[]).map((c) => <Choice key={c} on={d.category === c} title={CATEGORY[c]} onClick={() => set({ category: c })} />)}</div>
          <fieldset className="mt-8"><legend className="mb-2 text-lg font-bold">Please confirm</legend>
            {CHECKS.map((c, i) => <label key={c} className="flex min-h-12 cursor-pointer items-center gap-3 py-1.5"><input type="checkbox" className="size-6 shrink-0 accent-[var(--primary)]" checked={checks[i]} onChange={() => { setChecks(checks.map((x, k) => (k === i ? !x : x))); setError("") }} />{c}</label>)}
          </fieldset>
        </>}

        {step === 2 && <>
          <div className="grid gap-2.5 md:grid-cols-3">{(Object.keys(MEAL) as MealType[]).map((m) => <Choice key={m} on={d.mealType === m} title={MEAL[m].label} text={MEAL[m].blurb} onClick={() => set({ mealType: m, frequency: d.frequency && MEAL[m].frequencies.includes(d.frequency) ? d.frequency : "" })} />)}</div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="How often"><select className="field" disabled={!d.mealType} value={d.frequency} onChange={(e) => set({ frequency: e.target.value as Frequency })}><option value="">{d.mealType ? "Choose" : "Choose a meal type first"}</option>{d.mealType && MEAL[d.mealType].frequencies.map((f) => <option key={f} value={f}>{FREQUENCY[f]}</option>)}</select></Field>
            <Field label="For how long"><select className="field" value={d.duration} onChange={(e) => set({ duration: e.target.value as Duration })}><option value="">Choose</option>{(Object.keys(DURATION) as Duration[]).map((x) => <option key={x} value={x}>{DURATION[x]}</option>)}</select></Field>
          </div>
        </>}

        {step === 3 && <dl className="border-t">
          {([["Name", d.fullName, 0], ["Age", d.age, 0], ["Phone", d.phone || "None", 0], ["Address", d.address, 0], ["Notes", d.notes || "None", 0], ["Reason", d.category && CATEGORY[d.category], 1], ["Food", d.mealType && d.frequency && d.duration && `${MEAL[d.mealType].label}, ${FREQUENCY[d.frequency].toLowerCase()}, ${DURATION[d.duration]}`, 2]] as [string, string, number][]).map(([k, v, s]) => (
            <div key={k} className="flex items-center gap-4 border-b py-2.5"><dt className="w-20 shrink-0 text-muted-foreground">{k}</dt><dd className="min-w-0 flex-1 font-medium break-words">{v}</dd><Button type="button" variant="ghost" aria-label={`Change ${k.toLowerCase()}`} onClick={() => setStep(s)}>Change</Button></div>
          ))}
        </dl>}

        <p role="alert" className={cn("mt-6 font-semibold text-bad", !error && "sr-only")}>{error}</p>
        <div className="mt-6 flex gap-3">
          {step > 0 && <Button type="button" size="lg" variant="outline" onClick={() => { setError(""); setStep(step - 1) }}>Back</Button>}
          <Button type="submit" size="lg">{step === 3 ? "Submit application" : "Continue"}</Button>
        </div>
      </form>
      <aside className="hidden h-[34rem] flex-col justify-between self-start overflow-hidden rounded-xl bg-palm p-7 pb-0 text-ink lg:flex">
        <p className="text-lg font-semibold">This is a demo. Use a made-up person, not real details.</p>
        <People n={2} className="h-[24rem]" />
      </aside>
    </div>
  )
}
