export type Status = "pending" | "approved" | "rejected"
export type Category = "elderly" | "orphan" | "unemployed" | "homeless" | "disabled" | "sick" | "other"
export type MealType = "cooked" | "raw" | "combination"
export type Frequency = "once_daily" | "twice_daily" | "thrice_daily" | "weekly" | "biweekly"
export type Duration = "1_week" | "2_weeks" | "1_month" | "6_weeks" | "2_months"

export interface Member { id: string; name: string; role: "admin" | "member" }

export interface Draft {
  fullName: string
  age: string
  phone: string
  gender: string
  address: string
  notes: string
  category: Category | ""
  mealType: MealType | ""
  frequency: Frequency | ""
  duration: Duration | ""
}

export interface Beneficiary {
  id: string
  code: string
  fullName: string
  age: number
  phone: string
  gender: string
  address: string
  notes: string
  category: Category
  mealType: MealType
  frequency: Frequency
  duration: Duration
  registeredBy: string
  status: Status
  reason: string | null
  reviewedAt: string | null
  createdAt: string
}

export interface Partner {
  id: string
  name: string
  type: "vendor" | "grocery" | "logistics"
  contact: string
  phone: string
  address: string
  status: Status
}

export const CATEGORY: Record<Category, string> = {
  elderly: "Elderly", orphan: "Orphan or child alone", unemployed: "Out of work", homeless: "Homeless", disabled: "Physical disability", sick: "Sick", other: "Other",
}
export const MEAL: Record<MealType, { label: string; blurb: string; frequencies: Frequency[] }> = {
  cooked: { label: "Cooked meals", blurb: "For people who can't cook, because of illness, disability or no kitchen.", frequencies: ["once_daily", "twice_daily", "thrice_daily"] },
  raw: { label: "Raw ingredients", blurb: "For people who can cook but can't afford the food.", frequencies: ["weekly", "biweekly"] },
  combination: { label: "A mix of both", blurb: "For special cases, such as pregnancy or a medical diet.", frequencies: ["once_daily", "twice_daily", "weekly", "biweekly"] },
}
export const FREQUENCY: Record<Frequency, string> = {
  once_daily: "Once a day", twice_daily: "Twice a day", thrice_daily: "Three times a day", weekly: "Every week", biweekly: "Every two weeks",
}
export const DURATION: Record<Duration, string> = {
  "1_week": "1 week", "2_weeks": "2 weeks", "1_month": "1 month", "6_weeks": "6 weeks", "2_months": "2 months (longest)",
}
export const STATUS: Record<Status, string> = { pending: "Waiting for review", approved: "Approved", rejected: "Not approved" }
