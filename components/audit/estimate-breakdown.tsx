import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { aggregateDetail, secondsToHours, type HoursDetailItem } from "@/lib/audit-data"

type EstimateBreakdownProps = {
  detail: HoursDetailItem[]
  totalSeconds: number
}

function formatHours(hours: number) {
  return `${hours.toLocaleString(undefined, { maximumFractionDigits: 2 })} hrs`
}

export function EstimateBreakdown({ detail, totalSeconds }: EstimateBreakdownProps) {
  const rows = aggregateDetail(detail)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Estimate Line Items</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Line Item</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Est. Hours</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  No estimate line items.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.name}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary">{row.count}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatHours(secondsToHours(row.totalSeconds))}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2}>Total Estimated</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatHours(secondsToHours(totalSeconds))}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  )
}
