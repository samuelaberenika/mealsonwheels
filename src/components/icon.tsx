import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

export function Icon({ icon, className = "size-5" }: { icon: IconSvgElement; className?: string }) {
  return <HugeiconsIcon icon={icon} className={className} strokeWidth={1.7} aria-hidden="true" />
}
