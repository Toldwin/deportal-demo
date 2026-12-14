import { useMemo, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  GitCommitHorizontal,
  Package,
  Sparkles,
} from 'lucide-react'
import type { ChartVersion, Project } from '../../types'
import { CHART_VERSIONS, REPO_TREE } from '../../lib/deploy'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { cn } from '../../lib/format'

interface RepoExplorerProps {
  project: Project
  selectedFile: string
  onSelectFile: (path: string) => void
  chartVersion: ChartVersion
  onChartVersionChange: (version: ChartVersion) => void
}

export function RepoExplorer({
  project,
  selectedFile,
  onSelectFile,
  chartVersion,
  onChartVersionChange,
}: RepoExplorerProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const toggleFolder = (path: string) => {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const visible = useMemo(() => {
    return REPO_TREE.filter(
      (entry) =>
        !Array.from(collapsed).some(
          (dir) => entry.path === dir || entry.path.startsWith(`${dir}/`),
        ),
    )
  }, [collapsed])

  return (
    <Card className="flex min-h-[520px] flex-col overflow-hidden">
      <div className="border-b border-slate-200/80 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <GitBranch className="h-3.5 w-3.5 shrink-0 text-cyan-700" />
            <span className="truncate font-mono text-[10px] text-slate-700">
              {project.gitops.repo}
            </span>
          </div>
          <Badge tone="slate" mono>
            {project.gitops.branch}
          </Badge>
        </div>
        <div className="mt-2 flex items-center gap-2 text-[9px] text-slate-500">
          <GitCommitHorizontal className="h-3 w-3" />
          <span className="font-mono">main@4a9e0c1</span>
          <span>·</span>
          <span>workspace clean</span>
          <span className="ml-auto flex items-center gap-1 text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            synced
          </span>
        </div>
      </div>

      <div className="border-b border-slate-200/80 p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-700">
            <Package className="h-3.5 w-3.5 text-indigo-700" />
            Chart unifié
          </p>
          <span className="font-mono text-[8px] uppercase tracking-wider text-slate-500">
            OCI · charts.internal
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {CHART_VERSIONS.map((version) => {
            const active = chartVersion === version.value
            return (
              <button
                key={version.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChartVersionChange(version.value)}
                className={cn(
                  'rounded-lg border px-2.5 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                  active
                    ? 'border-cyan-500/35 bg-cyan-600/[0.07]'
                    : 'border-slate-200 bg-slate-50/40 hover:border-slate-300',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-slate-900">
                    {version.label}
                  </span>
                  {active ? (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  ) : (
                    <span className="h-4 w-4 rounded-full border border-slate-300" />
                  )}
                </div>
                <p
                  className={cn(
                    'mt-0.5 text-[8px]',
                    version.recommended ? 'text-emerald-700' : 'text-slate-500',
                  )}
                >
                  {version.recommended && <Sparkles className="mr-1 inline h-2.5 w-2.5" />}
                  {version.status}
                </p>
              </button>
            )
          })}
        </div>
        <p className="mt-2 font-mono text-[8px] text-slate-500">
          {chartVersion === 'v3.2.0'
            ? '+ readOnlyRootFilesystem · topologySpreadConstraints'
            : 'sans guards sécurité · maintenance uniquement'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <p className="mb-2 px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Explorateur
        </p>
        <div className="space-y-px">
          {visible.map((entry) => {
            const isDir = entry.kind === 'dir'
            const isCollapsed = collapsed.has(entry.path)
            const indent = { paddingLeft: `${8 + entry.depth * 12}px` }
            if (isDir) {
              return (
                <button
                  key={entry.path}
                  type="button"
                  onClick={() => toggleFolder(entry.path)}
                  style={indent}
                  className="flex w-full items-center gap-1.5 rounded-md py-1 pr-2 text-left text-[10px] text-slate-600 transition hover:bg-slate-100/50 hover:text-slate-800"
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
                  )}
                  {isCollapsed ? (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-amber-700/70" />
                  ) : (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-700/70" />
                  )}
                  <span className="truncate font-mono">{entry.name}</span>
                </button>
              )
            }
            const active = entry.path === selectedFile
            const isCi = entry.kind === 'ci'
            const isMd = entry.kind === 'md'
            return (
              <button
                key={entry.path}
                type="button"
                onClick={() => onSelectFile(entry.path)}
                style={indent}
                className={cn(
                  'relative flex w-full items-center gap-1.5 rounded-md py-1 pr-2 text-left font-mono text-[10px] transition',
                  active
                    ? 'bg-cyan-600/10 text-cyan-800 shadow-[inset_2px_0_0_0_rgba(34,211,238,0.7)]'
                    : 'text-slate-500 hover:bg-slate-100/40 hover:text-slate-700',
                )}
                title={entry.path}
              >
                <span className="h-3 w-3 shrink-0" />
                {isCi ? (
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-orange-700/80" />
                ) : isMd ? (
                  <FileText className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                ) : (
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-cyan-700/70" />
                )}
                <span className="truncate">{entry.name}</span>
                {active && (
                  <span className="ml-auto font-mono text-[8px] text-cyan-700/80">
                    open
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-slate-200/80 px-3 py-2.5">
        <div className="flex items-center justify-between font-mono text-[8px] text-slate-500">
          <span>1 dépôt · 5 environnements</span>
          <span className="flex items-center gap-1 text-emerald-700/80">
            <span className="h-1 w-1 rounded-full bg-emerald-500" />
            main protégé
          </span>
        </div>
      </div>
    </Card>
  )
}
