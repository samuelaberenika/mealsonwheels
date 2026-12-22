import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Draft } from "./types"

vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} })
const { browserRepository, makeCode, tidyCode } = await import("./repository")

const draft: Draft = { fullName: " Ada Test ", age: "40", phone: "", gender: "", address: "Ikeja", notes: "", category: "unemployed", mealType: "raw", frequency: "weekly", duration: "1_month" }
let repo: ReturnType<typeof browserRepository>

beforeEach(() => {
  const m = new Map<string, string>()
  repo = browserRepository({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) })
})

describe("applications", () => {
  it("can be registered, tracked and approved", async () => {
    const row = await repo.register(draft, "u2")
    expect(row).toMatchObject({ fullName: "Ada Test", status: "pending", phone: "N/A" })
    await repo.review(row.id, "approved")
    expect((await repo.findByCode(row.code))?.status).toBe("approved")
  })
  it("need a reason to be turned down, and lose it when reopened", async () => {
    await expect(repo.review("b2", "rejected", " ")).rejects.toThrow()
    await repo.review("b2", "rejected", "Outside the area")
    await repo.review("b2", "pending")
    expect(await repo.findByCode("MOW-Q9R3TM")).toMatchObject({ status: "pending", reason: null, reviewedAt: null })
  })
  it("refuse an incomplete form", async () => {
    await expect(repo.register({ ...draft, mealType: "" }, "u2")).rejects.toThrow()
  })
  it("go back to the samples on reset", async () => {
    await repo.register(draft, "u2")
    await repo.reset()
    expect((await repo.beneficiaries()).length).toBe(4)
  })
})

describe("codes", () => {
  it("are easy to read and typed loosely", () => {
    expect(makeCode()).toMatch(/^MOW-[A-HJKMNP-RT-Z2-46-9]{6}$/)
    expect(tidyCode(" mow 7k4p2x ")).toBe("MOW-7K4P2X")
    expect(tidyCode("7k4p2x")).toBe("MOW-7K4P2X")
  })
  it("return nothing when unknown", async () => expect(await repo.findByCode("MOW-AAAAAA")).toBeNull())
})
