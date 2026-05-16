'use client'

import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'

const STARS = [5, 4, 3, 2, 1] as const

interface Props {
  priceRange: [number, number]
  onPriceChange: (range: [number, number]) => void
  selectedStars: Set<number>
  onStarToggle: (star: number) => void
  totalResults: number
}

export default function SearchFilters({
  priceRange,
  onPriceChange,
  selectedStars,
  onStarToggle,
  totalResults,
}: Props) {
  return (
    <aside className="flex flex-col gap-0 divide-y divide-border rounded-md border border-border bg-card text-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <span className="font-semibold text-foreground">Filters</span>
        <span className="text-xs text-muted-foreground">{totalResults} properties</span>
      </div>

      {/* Price Range */}
      <div className="px-3 py-3">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Price per Night
        </p>
        <Slider
          min={0}
          max={50000}
          step={500}
          value={priceRange}
          onValueChange={(v) => onPriceChange(v as [number, number])}
          className="mb-3"
        />
        <div className="flex items-center justify-between text-xs text-foreground">
          <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
          <span>₹{priceRange[1].toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Star Rating */}
      <div className="px-3 py-3">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Star Rating
        </p>
        <div className="flex flex-col gap-2">
          {STARS.map((star) => (
            <label
              key={star}
              className="flex cursor-pointer items-center gap-2.5 text-xs"
            >
              <Checkbox
                checked={selectedStars.has(star)}
                onCheckedChange={() => onStarToggle(star)}
              />
              <span className="select-none text-yellow-500">
                {'★'.repeat(star)}{'☆'.repeat(5 - star)}
              </span>
              <span className="text-muted-foreground">{star} Star{star > 1 ? 's' : ''}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  )
}
