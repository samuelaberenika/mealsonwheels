import { useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"

export function TrackForm({ initial = "" }: { initial?: string }) {
  const [code, setCode] = useState(initial)
  const navigate = useNavigate()
  return (
    <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={(e) => { e.preventDefault(); if (code.trim()) navigate(`/track?code=${encodeURIComponent(code.trim())}`) }}>
      <label className="flex-1 font-semibold">Reference code
        <input className="field mt-1.5 h-13 font-normal uppercase placeholder:normal-case" value={code} onChange={(e) => setCode(e.target.value)} placeholder="For example MOW-7K4P2X" autoComplete="off" spellCheck={false} required />
      </label>
      <Button size="lg" type="submit">Check status</Button>
    </form>
  )
}
