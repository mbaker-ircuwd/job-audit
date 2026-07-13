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

type ActualBreakdownProps = {
  detail: HoursDetailItem[]
  totalSeconds: number
}

function formatHours(hours: number) {
  return `${hours.toLocaleString(undefined, { maximumFractionDigits: 2 })} hrs`
}

export function ActualBreakdown({ detail, totalSeconds }: ActualBreakdownProps) {
  const rows = aggregateDetail(detail)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Actual Time by Technician</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Technician</TableHead>
              <TableHead className="text-right">Entries</TableHead>
              <TableHead className="text-right">Actual Hours</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  No time logged.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.name}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline">{row.count}</Badge>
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
              <TableCell colSpan={2}>Total Actual</TableCell>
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
