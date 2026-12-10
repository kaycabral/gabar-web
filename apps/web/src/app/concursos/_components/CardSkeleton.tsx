import { Skeleton } from '@cbrl/design'

/** Loading placeholder with the exam `Card`'s shape. */
export default function CardSkeleton() {
  return (
    <div className="border-border flex h-full flex-col gap-6 rounded-xl border p-5">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
      <div className="border-border flex items-end justify-between gap-3 border-t pt-4">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="size-5" />
      </div>
    </div>
  )
}
