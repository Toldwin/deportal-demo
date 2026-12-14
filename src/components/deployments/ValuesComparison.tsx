import { SlidersHorizontal } from 'lucide-react'
import type { ChartVersion, ValuesRow } from '../../types'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { ENV_LABELS, ENV_ORDER, cn } from '../../lib/format'

interface ValuesComparisonProps {
  rows: ValuesRow[]
  chartVersion: ChartVersion
  componentName: string
}

const envAccent = {
  dev: 'text-cyan-700',
  rec: 'text-indigo-700',
  pprd: 'text-amber-700',
  prod: 'text-emerald-700',
}

export function ValuesComparison({
  rows,
  chartVersion,
  componentName,
}: ValuesComparisonProps) {
  const overrides = Object.fromEntries(
    ENV_ORDER.map((key) => [
      key,
      rows.filter((row) => row.values[key] !== row.common).length,
    ]),
  ) as Record<(typeof ENV_ORDER)[number], number>

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
            <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-700" />
            Paramètres comparés
          </p>
          <p className="mt-0.5 font-mono text-[9px] text-slate-500">
            {componentName} · values-common + surcharges
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge tone="indigo" mono>
            {chartVersion}
          </Badge>
          <Badge tone="slate" mono>
            {rows.length} clés
          </Badge>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] table-fixed text-left">
          <colgroup>
            <col className="w-[17%]" />
            <col className="w-[13%]" />
            {ENV_ORDER.map((key) => (
              <col key={key} className="w-[17.5%]" />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/40 text-[9px] uppercase tracking-wider text-slate-500">
              <th className="px-4 py-2 font-medium">Paramètre</th>
              <th className="px-3 py-2 font-medium">Base commune</th>
              {ENV_ORDER.map((key) => (
                <th key={key} className="px-3 py-2 font-medium">
                  <span className={cn('flex items-center gap-1.5', envAccent[key])}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {ENV_LABELS[key]}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70">
            {rows.map((row) => (
              <tr key={row.key} className="transition hover:bg-slate-100/60">
                <td className="px-4 py-2.5">
                  <span className={cn('text-[10px] text-sky-700', row.mono && 'font-mono')}>
                    {row.label}
                  </span>
                </td>
                <td className="px-3 py-2.5 font-mono text-[9px] leading-snug text-slate-500">
                  <span className="break-all">{row.common}</span>
                </td>
                {ENV_ORDER.map((key) => {
                  const value = row.values[key]
                  const override = value !== row.common
                  return (
                    <td key={key} className="px-3 py-2.5">
                      <span
                        className={cn(
                          'inline-flex max-w-full items-start gap-1.5 break-all rounded px-1.5 py-0.5 font-mono text-[9px] leading-snug',
                          override
                            ? 'border border-amber-500/20 bg-amber-500/[0.055] text-amber-800'
                            : 'text-slate-600',
                        )}
                        title={override ? 'Surcharge par rapport à la base commune' : 'Valeur commune'}
                      >
                        {override && (
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                        )}
                        <span className="min-w-0 break-all">{value}</span>
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50/40 text-[9px] text-slate-500">
              <td className="px-4 py-2">surcharges</td>
              <td className="px-3 py-2">—</td>
              {ENV_ORDER.map((key) => (
                <td key={key} className="px-3 py-2 font-mono">
                  {overrides[key]}/{rows.length}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200/80 px-4 py-2 text-[9px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          valeur surchargée par l’environnement
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          héritée de values-common
        </span>
        <span className="ml-auto font-mono">helm template · dry-run</span>
      </div>
    </Card>
  )
}
