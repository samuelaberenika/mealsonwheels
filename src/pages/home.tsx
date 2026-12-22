import { Link } from "react-router"
import { TrackForm } from "@/components/track-form"
import { Button } from "@/components/ui/button"
import { MEAL } from "@/lib/types"

const STEPS = [
  ["Register", "A society member visits the person, then fills in a four-step form."],
  ["Review", "The President or Secretary reads it and approves it or gives a reason."],
  ["Track", "The person follows progress with a code. No account needed."],
]
const WHO = ["Elderly people living alone", "Children without support", "People who lost their income", "People recovering from illness", "People with a disability", "People without a home"]

export default function Home() {
  return (
    <>
      <section className="overflow-hidden bg-plantain text-ink">
        <div className="wrap grid items-center gap-10 py-12 lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-[1.05fr_1fr] lg:py-10">
          <div>
            <h1 className="text-[clamp(3rem,7.4vw,7.5rem)] leading-[0.95]">A hot meal, brought to the door</h1>
            <p className="mt-6 max-w-[44ch] text-xl">Members of the Saint Vincent de Paul Society in Lagos register people who can't feed themselves, and get food to them.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-tomato text-white"><Link to="/register">Register someone</Link></Button>
              <Button asChild size="lg" variant="outline" className="border-ink hover:bg-ink hover:text-rice"><Link to="/track">Track an application</Link></Button>
            </div>
          </div>
          <img src="/photos/plate.webp" alt="A plate of jollof rice with chicken and coleslaw" width="1000" height="1000" className="roll mx-auto aspect-square w-full max-w-[min(42rem,78dvh)] rounded-full object-cover" />
        </div>
      </section>

      <section className="wrap py-20">
        <h2 className="text-4xl md:text-6xl">Food that fits the person</h2>
        <div className="mt-10 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <article className="relative isolate flex min-h-96 items-end overflow-hidden rounded-xl lg:row-span-2">
            <img src="/photos/soup.webp" alt="A bowl of egusi soup with greens and beef" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover" />
            <div className="m-4 max-w-md rounded-lg bg-rice p-6 text-ink"><h3 className="text-3xl">{MEAL.cooked.label}</h3><p className="mt-2 text-lg">{MEAL.cooked.blurb}</p></div>
          </article>
          <article className="grid overflow-hidden rounded-xl bg-leaf text-rice sm:grid-cols-[1fr_40%]">
            <div className="p-7"><h3 className="text-3xl">{MEAL.raw.label}</h3><p className="mt-2 text-lg">{MEAL.raw.blurb}</p></div>
            <img src="/photos/peppers.webp" alt="A basket of red peppers" loading="lazy" className="h-48 w-full object-cover sm:h-full" />
          </article>
          <article className="rounded-xl bg-palm p-7 text-ink"><h3 className="text-3xl">{MEAL.combination.label}</h3><p className="mt-2 max-w-[40ch] text-lg">{MEAL.combination.blurb}</p></article>
        </div>
      </section>

      <section className="bg-tomato py-20 text-white">
        <div className="wrap">
          <h2 className="text-4xl md:text-6xl">From a visit to a meal</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t-2 border-plantain pt-5"><h3 className="text-3xl">{i + 1}. {title}</h3><p className="mt-2 max-w-[36ch] text-lg">{text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="grid lg:grid-cols-2">
        <img src="/photos/market.webp" alt="People shopping at an open-air pepper and tomato market" loading="lazy" className="h-72 w-full object-cover lg:h-full" />
        <div className="wrap py-16 lg:py-24">
          <h2 className="text-4xl md:text-5xl">Who can be registered</h2>
          <ul className="mt-8 border-t">{WHO.map((x) => <li key={x} className="border-b py-3.5 text-xl font-medium">{x}</li>)}</ul>
          <p className="mt-5 max-w-[52ch] text-muted-foreground">Only society members can register someone. Support lasts up to two months, then it's looked at again.</p>
        </div>
      </section>

      <section className="wrap grid gap-8 py-20 lg:grid-cols-2 lg:items-center">
        <div><h2 className="text-4xl md:text-5xl">Already registered?</h2><p className="mt-3 text-lg text-muted-foreground">Enter the code you were given.</p></div>
        <TrackForm />
      </section>
    </>
  )
}
