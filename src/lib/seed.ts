import type { Beneficiary, Member, Partner } from "./types"

// Everyone here is made up.
export const MEMBERS: Member[] = [
  { id: "u1", name: "Grace Bello", role: "admin" },
  { id: "u2", name: "Mary Okafor", role: "member" },
  { id: "u3", name: "John Adeyemi", role: "member" },
]

const person = (id: string, code: string, rest: Omit<Beneficiary, "id" | "code" | "reason" | "reviewedAt"> & Partial<Pick<Beneficiary, "reason" | "reviewedAt">>): Beneficiary => ({ id, code, reason: null, reviewedAt: null, ...rest })

export const SEED = {
  beneficiaries: [
    person("b1", "MOW-7K4P2X", { fullName: "Emeka Obi", age: 67, phone: "N/A", gender: "Male", address: "Lagos Island", category: "elderly", mealType: "cooked", frequency: "once_daily", duration: "2_months", notes: "Lives alone with no family nearby. Finds stairs hard.", registeredBy: "u2", status: "approved", reviewedAt: "2026-12-03T10:00:00.000Z", createdAt: "2026-12-01T08:30:00.000Z" }),
    person("b2", "MOW-Q9R3TM", { fullName: "Chidinma Eze", age: 28, phone: "N/A", gender: "Female", address: "Apapa", category: "unemployed", mealType: "raw", frequency: "weekly", duration: "1_month", notes: "Lost her job last month. Has two children to feed.", registeredBy: "u2", status: "pending", createdAt: "2026-12-14T09:15:00.000Z" }),
    person("b3", "MOW-H6W8NC", { fullName: "Olawale Fashola", age: 8, phone: "N/A", gender: "Male", address: "Yaba", category: "orphan", mealType: "combination", frequency: "twice_daily", duration: "2_months", notes: "Referred by the children's home where he lives.", registeredBy: "u3", status: "pending", createdAt: "2026-12-16T11:00:00.000Z" }),
    person("b4", "MOW-D2V5YA", { fullName: "Funmilayo Adebisi", age: 72, phone: "N/A", gender: "Female", address: "Surulere", category: "sick", mealType: "cooked", frequency: "once_daily", duration: "1_month", notes: "Recovering from surgery and can't cook for now.", registeredBy: "u3", status: "rejected", reason: "A family member can help for now. Register again if that changes.", reviewedAt: "2026-12-10T14:00:00.000Z", createdAt: "2026-12-08T13:00:00.000Z" }),
  ] as Beneficiary[],
  partners: [
    { id: "p1", name: "Mama Titi Kitchen", type: "vendor", contact: "Titilayo Adeyemi", phone: "N/A", address: "Ikeja", status: "approved" },
    { id: "p2", name: "Greenleaf Foods", type: "grocery", contact: "Biodun Okonkwo", phone: "N/A", address: "Allen Avenue, Ikeja", status: "pending" },
  ] as Partner[],
}
