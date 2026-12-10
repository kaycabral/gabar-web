'use client'

import { StatusDot } from '@cbrl/design'
import { useEffect, useState } from 'react'

interface SyncIndicatorProps {
  lastSyncAt: string | null
}

function relativeLabel(lastSyncAt: string | null): string {
  if (!lastSyncAt) return 'há instantes'
  const then = new Date(lastSyncAt).getTime()
  if (Number.isNaN(then)) return 'há instantes'
  const diffMin = Math.max(1, Math.round((new Date().valueOf() - then) / 60000))
  if (diffMin < 60) return `há ${diffMin} ${diffMin === 1 ? 'minuto' : 'minutos'}`
  const diffHours = Math.round(diffMin / 60)
  if (diffHours < 24) return `há ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`
  const diffDays = Math.round(diffHours / 24)
  return `há ${diffDays} ${diffDays === 1 ? 'dia' : 'dias'}`
}

export function SyncIndicator({ lastSyncAt }: SyncIndicatorProps) {
  const [label, setLabel] = useState<string | null>(null)

  useEffect(() => {
    setLabel(relativeLabel(lastSyncAt))
    const id = window.setInterval(() => setLabel(relativeLabel(lastSyncAt)), 60_000)
    return () => window.clearInterval(id)
  }, [lastSyncAt])

  return (
    <p className="text-muted-foreground inline-flex shrink-0 items-center gap-2 text-sm">
      <StatusDot tone="success" />
      {label ? `Sincronizado ${label}` : 'Sincronizando…'}
    </p>
  )
}
