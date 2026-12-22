/** Humaaans illustrations by Pablo Stanley, CC0. */
export function People({ n, className = "" }: { n: 1 | 2 | 3 | 4; className?: string }) {
  return <img src={`/people/hero-${n}.svg`} alt="" className={`object-contain object-bottom ${className}`} />
}
