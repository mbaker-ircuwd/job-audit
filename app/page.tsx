"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Search, ClipboardList, AlertCircle, Loader2 } from "lucide-react"
import {
  fetchHours,
  fetchJobProducts,
  isValidContractId,
  secondsToHours,
  type EstimatedHoursResponse,
  type Product,
} from "@/lib/audit-data"
import { HoursSummary } from "@/components/audit/hours-summary"
import { EstimateBreakdown } from "@/components/audit/estimate-breakdown"
import { ActualBreakdown } from "@/components/audit/actual-breakdown"

export default function AuditPage() {
  const [jobInput, setJobInput] = useState("")
  const [jobNumber, setJobNumber] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [isLookingUp, setIsLookingUp] = useState(false)

  async function handleLookup() {
    const query = jobInput.trim()
    if (!query) return

    setSelectedProductId("")
    setProducts([])
    setNotFound(false)
    setLookupError(null)

    if (!isValidContractId(query)) {
      setJobNumber("")
      setLookupError("Enter a numeric job number.")
      return
    }

    setIsLookingUp(true)
    try {
      const result = await fetchJobProducts(query)
      setJobNumber(query)
      if (result.length === 0) {
        setNotFound(true)
      } else {
        setProducts(result)
      }
    } catch (err) {
      setJobNumber("")
      setLookupError((err as Error).message)
    } finally {
      setIsLookingUp(false)
    }
  }

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === selectedProductId) ?? null,
    [products, selectedProductId],
  )

  const {
    data,
    error,
    isLoading,
  } = useSWR<EstimatedHoursResponse>(
    selectedProduct ? ["hours", selectedProduct.id] : null,
    () => fetchHours(selectedProduct!.id),
  )

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-5">
          <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <ClipboardList className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-balance">Job Hours Audit</h1>
            <p className="text-sm text-muted-foreground">Internal auditing tool</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        {/* Lookup */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="job-number">Job Number</Label>
                <Input
                  id="job-number"
                  placeholder="Enter a job number"
                  value={jobInput}
                  onChange={(e) => setJobInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                      handleLookup()
                    }
                  }}
                />
              </div>
              <Button onClick={handleLookup} disabled={isLookingUp} className="sm:w-auto">
                {isLookingUp ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="size-4" aria-hidden="true" />
                )}
                Look up
              </Button>
            </div>

            {notFound && (
              <div className="mt-4 flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>No products found for that job number.</span>
              </div>
            )}

            {lookupError && (
              <div className="mt-4 flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>{lookupError}</span>
              </div>
            )}

            {products.length > 0 && (
              <div className="mt-6 space-y-2 border-t border-border pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Job {jobNumber}</p>
                  </div>
                </div>
                <div className="space-y-2 pt-2">
                  <Label htmlFor="product-select">Product</Label>
                  <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                    <SelectTrigger id="product-select" className="w-full sm:max-w-md">
                      <SelectValue placeholder="Select a product to audit">
                        {(value) =>
                          products.find((p) => String(p.id) === value)?.name ??
                          "Select a product to audit"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={String(product.id)}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {selectedProduct && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-balance">{selectedProduct.name}</h2>
              <p className="text-sm text-muted-foreground text-pretty">ID {selectedProduct.id}</p>
            </div>

            {isLoading && (
              <div className="flex items-center justify-center gap-2 rounded-md border border-border py-12 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Loading hours data&hellip;</span>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-3 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>{(error as Error).message}</span>
              </div>
            )}

            {data && !isLoading && !error && (
              <>
                <HoursSummary
                  estimated={secondsToHours(data.timeEstimate)}
                  actual={secondsToHours(data.timeActual)}
                />

                <div className="grid gap-6 lg:grid-cols-2">
                  <EstimateBreakdown detail={data.timeEstimateDetail} totalSeconds={data.timeEstimate} />
                  <ActualBreakdown detail={data.timeActualDetail} totalSeconds={data.timeActual} />
                </div>
              </>
            )}
          </div>
        )}

        {products.length > 0 && !selectedProduct && (
          <p className="text-center text-sm text-muted-foreground">
            Select a product above to view its estimated and actual hours.
          </p>
        )}
      </div>
    </main>
  )
}
