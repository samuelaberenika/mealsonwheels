import type { Beneficiary, Draft, Partner, Status } from "./types"

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api"

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const member = sessionStorage.getItem("mow_session") ?? ""
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", "X-Member": member, ...(init.headers ?? {}) },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(body?.detail ?? "Something went wrong", res.status)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const apiRepository = {
  beneficiaries: () => call<Beneficiary[]>("/beneficiaries"),
  register: (draft: Draft, _memberId: string) => call<Beneficiary>("/beneficiaries", { method: "POST", body: JSON.stringify({ ...draft, phone: draft.phone || "N/A", gender: draft.gender || "Not given" }) }),
  review: (id: string, status: Status, reason?: string) => call<Beneficiary>(`/beneficiaries/${id}/review`, { method: "POST", body: JSON.stringify({ status, reason }) }).then(() => undefined),
  findByCode: async (code: string) => {
    try { return await call<Beneficiary>(`/beneficiaries/${encodeURIComponent(code)}`) }
    catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e }
  },
  partners: () => call<Partner[]>("/partners"),
  reviewPartner: (id: string, status: Status) => call<Partner>(`/partners/${id}/review`, { method: "POST", body: JSON.stringify({ status }) }).then(() => undefined),
  reset: () => call<{ ok: boolean }>("/reset", { method: "POST" }).then(() => undefined),
}

export const apiMode = Boolean(BASE)
