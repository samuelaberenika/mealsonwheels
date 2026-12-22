import { SEED } from "./seed"
import type { Beneficiary, Draft, Partner, Status } from "./types"

/**
 * Everything the app does with data goes through this interface.
 * To use a real database, write another version of it that calls an API,
 * then change the last line of this file.
 */
export interface Repository {
  beneficiaries(): Promise<Beneficiary[]>
  register(draft: Draft, memberId: string): Promise<Beneficiary>
  review(id: string, status: Status, reason?: string): Promise<void>
  findByCode(code: string): Promise<Beneficiary | null>
  partners(): Promise<Partner[]>
  reviewPartner(id: string, status: Status): Promise<void>
  reset(): Promise<void>
}

type Data = typeof SEED
const KEY = "mow_v2"
const LETTERS = "ABCDEFGHJKMNPQRTUVWXYZ2346789" // no 0/O, 1/I/L or 5/S mix-ups in new codes

export function makeCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return "MOW-" + Array.from(bytes, (b) => LETTERS[b % LETTERS.length]).join("")
}

/** Accept codes typed with spaces, in lower case or without the dash. */
export const tidyCode = (input: string) => "MOW-" + input.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^MOW/, "")

export function browserRepository(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">): Repository {
  const read = (): Data => {
    try {
      const saved = JSON.parse(storage.getItem(KEY) ?? "null")
      if (Array.isArray(saved?.beneficiaries) && Array.isArray(saved?.partners)) return saved
    } catch { /* unreadable data falls back to the samples */ }
    return structuredClone(SEED)
  }
  const write = (d: Data) => storage.setItem(KEY, JSON.stringify(d))

  return {
    beneficiaries: async () => read().beneficiaries.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    async register(d, memberId) {
      if (!d.category || !d.mealType || !d.frequency || !d.duration) throw new Error("The form is not complete")
      const data = read()
      const row: Beneficiary = {
        id: crypto.randomUUID(), code: makeCode(), fullName: d.fullName.trim(), age: Number(d.age), phone: d.phone.trim() || "N/A", gender: d.gender || "Not given",
        address: d.address.trim(), notes: d.notes.trim(), category: d.category, mealType: d.mealType, frequency: d.frequency, duration: d.duration,
        registeredBy: memberId, status: "pending", reason: null, reviewedAt: null, createdAt: new Date().toISOString(),
      }
      data.beneficiaries.push(row)
      write(data)
      return row
    },
    async review(id, status, reason) {
      if (status === "rejected" && !reason?.trim()) throw new Error("A reason is needed")
      const data = read()
      const row = data.beneficiaries.find((b) => b.id === id)
      if (!row) throw new Error("Application not found")
      Object.assign(row, { status, reason: status === "rejected" ? reason!.trim() : null, reviewedAt: status === "pending" ? null : new Date().toISOString() })
      write(data)
    },
    findByCode: async (code) => read().beneficiaries.find((b) => b.code === tidyCode(code)) ?? null,
    partners: async () => read().partners,
    async reviewPartner(id, status) {
      const data = read()
      const row = data.partners.find((p) => p.id === id)
      if (!row) throw new Error("Partner not found")
      row.status = status
      write(data)
    },
    reset: async () => storage.removeItem(KEY),
  }
}

export const repository: Repository = browserRepository(globalThis.localStorage)
