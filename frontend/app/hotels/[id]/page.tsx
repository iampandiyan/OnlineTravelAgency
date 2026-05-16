export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { MapPinIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { HotelDetail } from '@/types/hotel'
import StickySubnav from './StickySubnav'
import RoomMatrix from './RoomMatrix'

const BACKEND = 'http://localhost:3001'

async function fetchHotel(
  id: string,
  checkIn: string,
  checkOut: string,
  guests: string,
): Promise<HotelDetail | null> {
  const params = new URLSearchParams({ checkIn, checkOut, guests })
  try {
    const res = await fetch(`${BACKEND}/search/hotels/${id}?${params}`, {
      cache: 'no-store',
    })
    if (res.status === 404) return null
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

// ── Image gallery ─────────────────────────────────────────────────────────────

function HotelGallery({ hotel }: { hotel: HotelDetail }) {
  const images = hotel.availableRoomTypes
    .flatMap((rt) => (rt.images ?? []).slice(0, 2))
    .slice(0, 5)

  if (images.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center bg-muted">
        <span className="text-6xl opacity-20">🏨</span>
      </div>
    )
  }

  const hasGrid = images.length >= 3

  return (
    <div
      className="grid gap-0.5 overflow-hidden"
      style={{
        gridTemplateColumns: hasGrid ? '2fr 1fr 1fr' : `repeat(${Math.min(images.length, 2)}, 1fr)`,
        gridTemplateRows: hasGrid ? '1fr 1fr' : '1fr',
        height: '300px',
      }}
    >
      {images.map((img, i) => (
        <div
          key={i}
          className="overflow-hidden bg-muted"
          style={i === 0 && hasGrid ? { gridRow: '1 / 3' } : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${BACKEND}/uploads/rooms/${img}`}
            alt={`${hotel.name} photo ${i + 1}`}
            className="h-full w-full object-cover"
          />
        </div>
      ))}
    </div>
  )
}

// ── Star display ──────────────────────────────────────────────────────────────

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-sm text-yellow-500" aria-label={`${rating} star hotel`}>
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </span>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function HotelDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>
}) {
  const { id } = await params
  const sp = await searchParams
  const checkIn = sp.checkIn ?? ''
  const checkOut = sp.checkOut ?? ''
  const guests = sp.guests ?? '2'

  if (!checkIn || !checkOut) notFound()

  const hotel = await fetchHotel(id, checkIn, checkOut, guests)
  if (!hotel) notFound()

  return (
    <div className="flex flex-1 flex-col">
      {/* Gallery */}
      <HotelGallery hotel={hotel} />

      {/* Hotel header */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="font-heading text-xl font-bold text-foreground">{hotel.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Stars rating={hotel.starRating} />
                <Badge variant="outline" className="rounded text-[10px]">
                  {hotel.starRating}-Star Hotel
                </Badge>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPinIcon className="size-3" />
                  {hotel.city}
                  {hotel.address ? ` · ${hotel.address}` : ''}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground">Starting from</p>
              {hotel.availableRoomTypes.length > 0 && (
                <p className="font-heading text-lg font-bold text-foreground">
                  ₹
                  {Math.min(...hotel.availableRoomTypes.map((rt) => Number(rt.basePrice))).toLocaleString('en-IN')}
                </p>
              )}
              <p className="text-[10px] text-muted-foreground">per night</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky subnav */}
      <StickySubnav />

      {/* Page content */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {/* Overview */}
        <section id="overview" className="mb-8 scroll-mt-24">
          <h2 className="mb-3 font-heading text-sm font-semibold text-foreground">About This Property</h2>
          {hotel.description ? (
            <p className="text-sm text-muted-foreground leading-relaxed">{hotel.description}</p>
          ) : (
            <p className="text-sm text-muted-foreground italic">No description provided.</p>
          )}
        </section>

        {/* Rooms */}
        <section id="rooms" className="mb-8 scroll-mt-24">
          <h2 className="mb-3 font-heading text-sm font-semibold text-foreground">
            Rooms &amp; Availability
            <span className="ml-2 font-normal text-muted-foreground">
              ({hotel.availableRoomTypes.length} room type{hotel.availableRoomTypes.length !== 1 ? 's' : ''} available)
            </span>
          </h2>
          <RoomMatrix
            hotelId={hotel.id}
            roomTypes={hotel.availableRoomTypes}
            checkIn={checkIn}
            checkOut={checkOut}
            guests={guests}
          />
        </section>

        {/* Policies */}
        <section id="policies" className="scroll-mt-24">
          <h2 className="mb-3 font-heading text-sm font-semibold text-foreground">Hotel Policies</h2>
          <div className="rounded-md border border-border bg-card px-4 py-3">
            {hotel.policies ? (
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {hotel.policies}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">No policies specified.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
