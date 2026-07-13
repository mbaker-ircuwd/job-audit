import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, TrendingDown, TrendingUp, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

type HoursSummaryProps = {
  estimated: number
  actual: number
}

function formatHours(value: number) {
  return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} hrs`
}

export function HoursSummary({ estimated, actual }: HoursSummaryProps) {
  const variance = actual - estimated
  const overBudget = variance > 0
  const onBudget = variance === 0
  const pct = estimated > 0 ? (variance / estimated) * 100 : 0

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Estimated Hours</CardTitle>
          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold tabular-nums">{formatHours(estimated)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Actual Hours</CardTitle>
          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold tabular-nums">{formatHours(actual)}</p>
        </CardContent>
      </Card>

      <Card
        className={cn(
          onBudget
            ? "border-border"
            : overBudget
              ? "border-destructive/40 bg-destructive/5"
              : "border-primary/30 bg-primary/5",
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Variance</CardTitle>
          {onBudget ? (
            <Minus className="size-4 text-muted-foreground" aria-hidden="true" />
          ) : overBudget ? (
            <TrendingUp className="size-4 text-destructive" aria-hidden="true" />
          ) : (
            <TrendingDown className="size-4 text-primary" aria-hidden="true" />
          )}
        </CardHeader>
        <CardContent>
          <p
            className={cn(
              "text-3xl font-semibold tabular-nums",
              onBudget ? "text-foreground" : overBudget ? "text-destructive" : "text-primary",
            )}
          >
            {overBudget ? "+" : ""}
            {formatHours(variance)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {onBudget ? "On estimate" : `${overBudget ? "+" : ""}${pct.toFixed(1)}% vs estimate`}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
