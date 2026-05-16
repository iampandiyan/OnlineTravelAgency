'use client'

import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import api from '@/lib/axios'
import { countNights, formatDate } from '@/lib/date-utils'
import type { HotelDetail } from '@/types/hotel'

const FIELD_CLS =
  'h-8 rounded border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring'

interface BookingGuest {
  id: string
  phone: string
  role: string
}

interface BookingRoomType {
  id: string
  name: string
  hotelId: string
}

interface PartnerBooking {
  id: string
  guestId: string
  roomTypeId: string
  checkInDate: string
  checkOutDate: string
  totalAmount: number | string
  status: string
  paymentReference: string | null
  createdAt: string
  guest: BookingGuest | null
  roomType: BookingRoomType | null
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  CONFIRMED: 'default',
  PENDING: 'secondary',
  PAYMENT_FAILED: 'destructive',
  CANCELLED: 'outline',
  COMPLETED: 'default',
}

export default function PartnerBookingsPage() {
  const [hotels, setHotels] = useState<HotelDetail[]>([])
  const [selectedHotelId, setSelectedHotelId] = useState('')
  const [bookings, setBookings] = useState<PartnerBooking[]>([])
  const [hotelsLoading, setHotelsLoading] = useState(true)
  const [bookingsLoading, setBookingsLoading] = useState(false)

  useEffect(() => {
    api.get<HotelDetail[]>('/hotels/my-hotels')
      .then((r) => {
        setHotels(r.data)
        if (r.data.length > 0) setSelectedHotelId(r.data[0].id)
      })
      .catch(() => {})
      .finally(() => setHotelsLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedHotelId) return
    setBookingsLoading(true)
    setBookings([])
    api.get<PartnerBooking[]>(`/bookings/hotel/${selectedHotelId}`)
      .then((r) => setBookings(r.data))
      .catch(() => {})
      .finally(() => setBookingsLoading(false))
  }, [selectedHotelId])

  const selectedHotel = hotels.find((h) => h.id === selectedHotelId)

  return (
    <div className="p-6">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <h1 className="font-heading text-base font-bold text-foreground">Bookings</h1>
          <p className="text-xs text-muted-foreground">Guest reservations for your properties</p>
        </div>
        {!hotelsLoading && hotels.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-muted-foreground">Property</label>
            <select
              value={selectedHotelId}
              onChange={(e) => setSelectedHotelId(e.target.value)}
              className={FIELD_CLS}
            >
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>{h.name} — {h.city}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {hotels.length === 0 && !hotelsLoading && (
        <p className="text-sm text-muted-foreground">
          You have no hotels yet. Add one in{' '}
          <a href="/partner/hotels" className="text-primary underline">My Hotels</a>.
        </p>
      )}

      {selectedHotel && (
        <div className="overflow-hidden rounded-md border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="pl-3 text-xs">Guest</TableHead>
                <TableHead className="text-xs">Room Type</TableHead>
                <TableHead className="text-xs">Check-in</TableHead>
                <TableHead className="text-xs">Check-out</TableHead>
                <TableHead className="text-xs">Nights</TableHead>
                <TableHead className="text-xs">Total</TableHead>
                <TableHead className="pr-3 text-xs">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <TableCell key={j} className={j === 0 ? 'pl-3' : j === 6 ? 'pr-3' : ''}>
                        <Skeleton className="h-3.5 w-20" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : bookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                    No bookings yet for {selectedHotel.name}.
                  </TableCell>
                </TableRow>
              ) : (
                bookings.map((b) => {
                  const nights = countNights(b.checkInDate, b.checkOutDate)
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="pl-3">
                        <p className="text-xs font-medium text-foreground">
                          {b.guest?.phone ?? b.guestId.slice(0, 8)}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs text-foreground">
                        {b.roomType?.name ?? '—'}
                      </TableCell>
                      <TableCell className="text-xs text-foreground">
                        {formatDate(b.checkInDate)}
                      </TableCell>
                      <TableCell className="text-xs text-foreground">
                        {formatDate(b.checkOutDate)}
                      </TableCell>
                      <TableCell className="text-xs text-foreground">{nights}</TableCell>
                      <TableCell className="text-xs font-medium text-foreground">
                        ₹{Number(b.totalAmount).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="pr-3">
                        <Badge
                          variant={STATUS_VARIANT[b.status] ?? 'outline'}
                          className="rounded text-[10px]"
                        >
                          {b.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
