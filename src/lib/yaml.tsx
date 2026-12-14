import type { ReactNode } from 'react'
import { cn } from './format'

function valueNode(raw: string, key: string): ReactNode {
  const leading = raw.match(/^\s*/)?.[0] ?? ''
  const content = raw.trim()
  if (!content) return <span>{leading}</span>

  const commentIndex = content.indexOf(' #')
  const value = commentIndex >= 0 ? content.slice(0, commentIndex).trimEnd() : content
  const comment = commentIndex >= 0 ? content.slice(commentIndex) : ''

  let className = 'text-slate-700'
  if (/^".*"$/.test(value) || /^'.*'$/.test(value)) {
    className = 'text-emerald-700'
  } else if (/^(true|false|yes|no|on|off)$/i.test(value)) {
    className = 'text-violet-700'
  } else if (/^-?\d+(\.\d+)?$/.test(value)) {
    className = 'text-amber-700'
  } else if (/^(null|~)$/i.test(value)) {
    className = 'text-slate-500'
  } else if (/^[|>]/.test(value)) {
    className = 'text-slate-600'
  }

  return (
    <span key={key}>
      <span>{leading}</span>
      <span className={className}>{value}</span>
      {comment && <span className="text-slate-400 italic"> {comment}</span>}
    </span>
  )
}

export function YamlLine({ line, index }: { line: string; index: number }) {
  if (!line.trim()) return <span> </span>

  if (/^\s*#/.test(line)) {
    return <span className="text-slate-400 italic">{line}</span>
  }

  if (/^\s*---\s*$/.test(line)) {
    return <span className="text-slate-400">{line}</span>
  }

  const keyMatch = line.match(/^(\s*)(-\s+)?([\w./-]+):(.*)$/)
  if (keyMatch) {
    const [, indent, dash, key, rest] = keyMatch
    return (
      <span key={index}>
        <span>{indent}</span>
        {dash && <span className="text-slate-400">{dash}</span>}
        <span className="text-sky-700">{key}</span>
        <span className="text-slate-500">:</span>
        {valueNode(rest, `v-${index}`)}
      </span>
    )
  }

  const listMatch = line.match(/^(\s*)(-\s+)(.*)$/)
  if (listMatch) {
    const [, indent, dash, rest] = listMatch
    return (
      <span key={index}>
        <span>{indent}</span>
        <span className="text-slate-400">{dash}</span>
        {valueNode(rest, `lv-${index}`)}
      </span>
    )
  }

  return <span className="text-slate-600">{line}</span>
}

interface YamlCodeProps {
  content: string
  className?: string
  showLineNumbers?: boolean
}

export function YamlCode({ content, className, showLineNumbers = true }: YamlCodeProps) {
  const lines = content.split('\n')
  return (
    <div
      className={cn(
        'overflow-auto rounded-lg border border-slate-200 bg-slate-50 font-mono text-[10px] leading-[1.75]',
        className,
      )}
    >
      <div className="min-w-max py-2">
        {lines.map((line, index) => (
          <div key={index} className="flex hover:bg-slate-200/40">
            {showLineNumbers && (
              <span
                aria-hidden
                className="w-10 shrink-0 select-none border-r border-slate-200/60 pr-2 text-right text-[9px] text-slate-400"
              >
                {index + 1}
              </span>
            )}
            <code className="whitespace-pre px-3 text-slate-700">
              <YamlLine line={line} index={index} />
            </code>
          </div>
        ))}
      </div>
    </div>
  )
}
