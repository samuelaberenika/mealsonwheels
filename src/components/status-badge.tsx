import { STATUS, type Status } from "@/lib/types"
import { cn } from "@/lib/utils"

const TONE: Record<Status, string> = { pending: "bg-wait-soft text-wait", approved: "bg-good-soft text-good", rejected: "bg-bad-soft text-bad" }

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn("inline-block rounded-md px-2.5 py-1 text-sm font-semibold whitespace-nowrap", TONE[status])}>{STATUS[status]}</span>
}
