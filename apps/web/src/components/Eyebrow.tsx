import { cn } from '@/lib/utils'
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

interface EyebrowProps<T extends ElementType = 'p'> {
  as?: T
  index?: string
  className?: string
  children: ReactNode
}

/**
 * Section eyebrow: orange accent line + orange uppercase label.
 * Pass `index` to prefix with a numeric section marker (e.g. "01").
 */
export function Eyebrow<T extends ElementType = 'p'>({
  as,
  index,
  className,
  children,
  ...rest
}: EyebrowProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof EyebrowProps<T>>) {
  const Tag = (as ?? 'p') as ElementType
  return (
    <Tag
      className={cn(
        'text-eyebrow text-muted-foreground inline-flex items-center gap-2.5',
        className,
      )}
      {...rest}
    >
      {index && <span className="tabular-nums">{index}</span>}
      <span aria-hidden className="bg-brand inline-block h-0.5 w-6 shrink-0 rounded-full" />
      <span>{children}</span>
    </Tag>
  )
}
