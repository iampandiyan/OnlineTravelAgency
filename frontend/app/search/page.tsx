import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import SearchPageClient from './SearchPageClient'

function SearchFallback() {
  return (
    <div className="flex flex-1 flex-col bg-muted/30">
      <div className="border-b border-border bg-hero px-4 py-3">
        <div className="mx-auto max-w-7xl">
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl px-4 py-4">
        <Skeleton className="mb-4 h-4 w-48" />
        <div className="flex gap-4">
          <Skeleton className="hidden h-64 w-52 shrink-0 lg:block" />
          <div className="flex flex-1 flex-col gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-md" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchPageClient />
    </Suspense>
  )
}
