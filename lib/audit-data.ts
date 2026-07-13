// ---------------------------------------------------------------------------
// API configuration
// ---------------------------------------------------------------------------

const API_BASE = "https://api.integrityprodserver.com"

// ---------------------------------------------------------------------------
// Job / product lookup
//
// Products for a job are looked up live by contract id. The endpoint returns
// one row per product, where `id` is the value passed to the hours endpoint
// and `productid` is the human-readable product label.
// ---------------------------------------------------------------------------

export type Product = {
  /** Numeric id passed to the hours endpoint. */
  id: number
  name: string
}

type ProductRow = {
  id: number
  productid: string
}

/**
 * Look up the products for a job by its contract id.
 *
 * The contract id is interpolated into a raw SQL query, so callers must
 * validate it before calling (see `isValidContractId`).
 */
export async function fetchJobProducts(contractId: string): Promise<Product[]> {
  const sql = `SELECT id, productid FROM ProspectJobs WHERE contractid = '${contractId}'`
  const url = `${API_BASE}/intserver-api/lp/customReport.php?rptSQL=${encodeURIComponent(sql)}`

  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to load products (status ${res.status}).`)
  }

  const rows = (await res.json()) as ProductRow[]
  return rows.map((row) => ({ id: row.id, name: row.productid }))
}

/** Contract ids are numeric; enforce that before building the SQL query. */
export function isValidContractId(value: string): boolean {
  return /^\d+$/.test(value.trim())
}

// ---------------------------------------------------------------------------
// Hours endpoint types + helpers
// ---------------------------------------------------------------------------

export type HoursDetailItem = {
  name: string
  /** Time in seconds. */
  time: number
}

export type EstimatedHoursResponse = {
  /** Total estimated time in seconds. */
  timeEstimate: number
  timeEstimateDetail: HoursDetailItem[]
  /** Total actual time in seconds. */
  timeActual: number
  timeActualDetail: HoursDetailItem[]
}

const SECONDS_PER_HOUR = 3600

/** Convert a number of seconds into decimal hours. */
export function secondsToHours(seconds: number): number {
  return seconds / SECONDS_PER_HOUR
}

export type AggregatedDetail = {
  name: string
  count: number
  /** Combined time in seconds. */
  totalSeconds: number
}

/**
 * Collapse repeated detail rows (same name) into a single row with a count and
 * combined time. Useful because the estimate detail can repeat identical line
 * items, and technicians can appear across multiple entries.
 */
export function aggregateDetail(items: HoursDetailItem[]): AggregatedDetail[] {
  const map = new Map<string, AggregatedDetail>()
  for (const item of items) {
    const existing = map.get(item.name)
    if (existing) {
      existing.count += 1
      existing.totalSeconds += item.time
    } else {
      map.set(item.name, { name: item.name, count: 1, totalSeconds: item.time })
    }
  }
  return Array.from(map.values()).sort((a, b) => b.totalSeconds - a.totalSeconds)
}

/** Fetch estimated/actual hours for a product id directly from the hours service. */
export async function fetchHours(id: number): Promise<EstimatedHoursResponse> {
  const res = await fetch(
    `${API_BASE}/internal/getEstimatedHours.php?id=${encodeURIComponent(id)}`,
  )
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? "Failed to load hours data.")
  }
  return res.json()
}
