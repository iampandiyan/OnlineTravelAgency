import Link from 'next/link'
import { MapPinIcon, ArrowRightIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { HotelSearchResult } from '@/types/search'

const BACKEND = 'http://localhost:3001'

interface Props {
  hotel: HotelSearchResult
  checkIn: string
  checkOut: string
  guests: string
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="text-xs text-yellow-500" aria-label={`${rating} stars`}>
      {'★'.repeat(rating)}
      {'☆'.repeat(5 - rating)}
    </span>
  )
}

export default function HotelCard({ hotel, checkIn, checkOut, guests }: Props) {
  const params = new URLSearchParams({ checkIn, checkOut, guests })
  const href = `/hotels/${hotel.id}?${params.toString()}`

  const imgSrc = hotel.coverImage
    ? `${BACKEND}/uploads/rooms/${hotel.coverImage}`
    : null

  return (
    <article className="flex overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-primary/40">
      {/* Image */}
      <div className="relative h-auto w-44 shrink-0 bg-muted">
        {imgSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgSrc}
            alt={hotel.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full min-h-[120px] w-full items-center justify-center text-muted-foreground">
            <span className="text-3xl opacity-30">🏨</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div className="flex items-start justify-between gap-3">
          {/* Left — hotel info */}
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-heading text-sm font-semibold text-foreground">
              {hotel.name}
            </h3>
            <div className="mt-0.5 flex items-center gap-2">
              <StarDisplay rating={hotel.starRating} />
              <Badge variant="outline" className="rounded text-[10px]">
                {hotel.starRating}-Star Hotel
              </Badge>
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPinIcon className="size-3 shrink-0" />
              {hotel.city}
              {hotel.address ? ` · ${hotel.address}` : ''}
            </p>
            {hotel.description && (
              <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                {hotel.description}
              </p>
            )}
          </div>

          {/* Right — price + CTA */}
          <div className="flex shrink-0 flex-col items-end gap-2">
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground">Starting from</p>
              <p className="font-heading text-base font-bold text-foreground">
                ₹{hotel.minPrice.toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-muted-foreground">per night</p>
            </div>
            <Button asChild size="sm" className="h-7 gap-1 text-xs">
              <Link href={href}>
                View Rooms
                <ArrowRightIcon className="size-3" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
