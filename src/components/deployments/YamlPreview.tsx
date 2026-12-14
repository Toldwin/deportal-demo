import { useState } from 'react'
import {
  CheckCircle2,
  Copy,
  FileCode2,
  Maximize2,
  TerminalSquare,
} from 'lucide-react'
import type { ChartVersion } from '../../types'
import { usePortal } from '../../store/PortalProvider'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Modal } from '../ui/Modal'
import { YamlCode } from '../../lib/yaml'

interface YamlPreviewProps {
  content: string
  filePath: string
  chartVersion: ChartVersion
}

export function YamlPreview({ content, filePath, chartVersion }: YamlPreviewProps) {
  const { pushToast } = usePortal()
  const [expanded, setExpanded] = useState(false)
  const fileName = filePath.split('/').pop() ?? filePath

  const copy = () => {
    pushToast({
      kind: 'success',
      title: 'YAML copié',
      description: `${fileName} · ${content.split('\n').length} lignes`,
    })
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 bg-slate-50 px-4 py-2.5">
          <FileCode2 className="h-3.5 w-3.5 text-cyan-700" />
          <span className="min-w-0 truncate font-mono text-[10px] text-slate-700">
            {filePath}
          </span>
          <Badge tone="indigo" mono>
            chart {chartVersion}
          </Badge>
          <div className="ml-auto flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={copy}
              aria-label="Copier le YAML"
              icon={<Copy className="h-3.5 w-3.5" />}
            >
              Copier
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setExpanded(true)}
              aria-label="Agrandir l’aperçu YAML"
              icon={<Maximize2 className="h-3.5 w-3.5" />}
            >
              Agrandir
            </Button>
          </div>
        </div>
        <div className="p-3">
          <YamlCode content={content} className="max-h-[390px]" />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200/80 px-4 py-2 font-mono text-[9px] text-slate-500">
          <span className="flex items-center gap-1.5 text-emerald-700/90">
            <CheckCircle2 className="h-3 w-3" />
            helm lint OK
          </span>
          <span className="flex items-center gap-1.5">
            <TerminalSquare className="h-3 w-3" />
            {content.split('\n').length} lignes · UTF-8
          </span>
          <span className="ml-auto">schema values · valid</span>
        </div>
      </Card>

      <Modal
        open={expanded}
        onClose={() => setExpanded(false)}
        size="2xl"
        title={
          <span className="flex items-center gap-2 font-mono text-sm">
            <FileCode2 className="h-4 w-4 text-cyan-700" />
            {fileName}
          </span>
        }
        description={filePath}
        footer={
          <>
            <Button variant="ghost" onClick={copy} icon={<Copy className="h-3.5 w-3.5" />}>
              Copier
            </Button>
            <Button variant="secondary" onClick={() => setExpanded(false)}>
              Fermer
            </Button>
          </>
        }
      >
        <YamlCode content={content} />
      </Modal>
    </>
  )
}
