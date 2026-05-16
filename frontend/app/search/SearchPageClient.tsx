'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { MapIcon } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import SearchFilters from '@/components/search/SearchFilters'
import HotelCard from '@/components/search/HotelCard'
import SearchWidget from '@/components/home/SearchWidget'
import api from '@/lib/axios'
import type { HotelSearchResult } from '@/types/search'

function HotelCardSkeleton() {
  return (
    <div className="flex overflow-hidden rounded-md border border-border bg-card">
      <Skeleton className="h-32 w-44 shrink-0 rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-3 w-1/3" />
        <div className="mt-auto flex justify-end gap-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-7 w-24" />
        </div>
      </div>
    </div>
  )
}

export default function SearchPageClient() {
  const params = useSearchParams()
  const city = params.get('city') ?? ''
  const checkIn = params.get('checkIn') ?? ''
  const checkOut = params.get('checkOut') ?? ''
  const guests = params.get('guests') ?? '2'

  const [results, setResults] = useState<HotelSearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000])
  const [selectedStars, setSelectedStars] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!city || !checkIn || !checkOut) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    api
      .get<HotelSearchResult[]>('/search/hotels', {
        params: { city, checkIn, checkOut, guests },
      })
      .then((res) => setResults(res.data))
      .catch(() => setError('Failed to load results. Please try again.'))
      .finally(() => setLoading(false))
  }, [city, checkIn, checkOut, guests])

  const handleStarToggle = useCallback((star: number) => {
    setSelectedStars((prev) => {
      const next = new Set(prev)
      next.has(star) ? next.delete(star) : next.add(star)
      return next
    })
  }, [])

  const filtered = results.filter((h) => {
    const priceOk = h.minPrice >= priceRange[0] && h.minPrice <= priceRange[1]
    const starOk = selectedStars.size === 0 || selectedStars.has(h.starRating)
    return priceOk && starOk
  })

  const hasParams = city && checkIn && checkOut

  return (
    <div className="flex flex-1 flex-col bg-muted/30">
      {/* Compact search bar re-run strip */}
      <div className="border-b border-border bg-hero px-4 py-3">
        <div className="mx-auto max-w-7xl">
          <SearchWidget />
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-4">
        {!hasParams ? (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Enter a destination to start searching.
          </p>
        ) : (
          <>
            {/* Result count header */}
            <div className="mb-3 flex items-center justify-between">
              <h1 className="font-heading text-sm font-semibold text-foreground">
                {loading
                  ? 'Searching…'
                  : `${filtered.length} ${filtered.length === 1 ? 'property' : 'properties'} in `}
                {!loading && (
                  <span className="text-primary">{city}</span>
                )}
              </h1>
              {!loading && (
                <p className="text-xs text-muted-foreground">
                  {checkIn} → {checkOut} · {guests} guest{Number(guests) > 1 ? 's' : ''}
                </p>
              )}
            </div>

            <div className="flex gap-4">
              {/* Left — Filters */}
              <div className="hidden w-52 shrink-0 lg:block">
                <SearchFilters
                  priceRange={priceRange}
                  onPriceChange={setPriceRange}
                  selectedStars={selectedStars}
                  onStarToggle={handleStarToggle}
                  totalResults={filtered.length}
                />
              </div>

              {/* Middle — Results */}
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <HotelCardSkeleton key={i} />
                  ))
                ) : error ? (
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                    {error}
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="rounded-md border border-border bg-card p-8 text-center">
                    <p className="text-sm font-medium text-foreground">No properties found</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try adjusting your dates, filters, or searching a different city.
                    </p>
                  </div>
                ) : (
                  filtered.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      checkIn={checkIn}
                      checkOut={checkOut}
                      guests={guests}
                    />
                  ))
                )}
              </div>

              {/* Right — Map placeholder */}
              <div className="hidden w-60 shrink-0 xl:block">
                <div className="sticky top-16 flex flex-col items-center justify-center rounded-md border border-border bg-card px-4 py-10 text-center">
                  <MapIcon className="mb-3 size-8 text-muted-foreground/40" />
                  <p className="text-xs font-medium text-foreground">Interactive Map View</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Coming Soon</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
