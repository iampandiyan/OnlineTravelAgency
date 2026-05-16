'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { UsersIcon, Loader2Icon } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import MockPaymentDialog from '@/components/booking/MockPaymentDialog'
import AuthDialog from '@/components/auth/AuthDialog'
import api from '@/lib/axios'
import { useAuth } from '@/context/AuthContext'
import { countNights } from '@/lib/date-utils'
import type { RoomTypeResult } from '@/types/hotel'

const BACKEND = 'http://localhost:3001'

interface BookingResponse {
  id: string
  totalAmount: number
}

interface Props {
  hotelId: string
  roomTypes: RoomTypeResult[]
  checkIn: string
  checkOut: string
  guests: string
}

interface DialogState {
  open: boolean
  bookingId: string
  roomTypeName: string
  totalAmount: number
}

const DEFAULT_DIALOG: DialogState = {
  open: false,
  bookingId: '',
  roomTypeName: '',
  totalAmount: 0,
}

export default function RoomMatrix({ hotelId, roomTypes, checkIn, checkOut, guests }: Props) {
  const { user } = useAuth()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [dialogState, setDialogState] = useState<DialogState>(DEFAULT_DIALOG)
  const [authOpen, setAuthOpen] = useState(false)

  const nights = countNights(checkIn, checkOut)

  const handleBookNow = async (rt: RoomTypeResult) => {
    if (!user) {
      setAuthOpen(true)
      return
    }
    if (user.role !== 'GUEST') {
      toast.error('Only guests can make bookings.')
      return
    }

    setLoadingId(rt.id)
    try {
      const res = await api.post<BookingResponse>('/bookings', {
        roomTypeId: rt.id,
        checkIn,
        checkOut,
      })
      setDialogState({
        open: true,
        bookingId: res.data.id,
        roomTypeName: rt.name,
        totalAmount: res.data.totalAmount,
      })
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Failed to create booking. Please try again.'
      toast.error(msg)
    } finally {
      setLoadingId(null)
    }
  }

  if (roomTypes.length === 0) {
    return (
      <div className="rounded-md border border-border bg-card px-4 py-8 text-center">
        <p className="text-sm font-medium text-foreground">No rooms available</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Try different dates or a higher guest count.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-hidden rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[280px] pl-3 text-xs">Room Type</TableHead>
              <TableHead className="text-xs">Guests</TableHead>
              <TableHead className="text-xs">Price / Night</TableHead>
              <TableHead className="text-xs">Total ({nights} night{nights > 1 ? 's' : ''})</TableHead>
              <TableHead className="pr-3 text-right text-xs"></TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {roomTypes.map((rt) => {
              const pricePerNight = Number(rt.basePrice)
              const total = pricePerNight * nights
              const thumb = rt.images?.[0]
                ? `${BACKEND}/uploads/rooms/${rt.images[0]}`
                : null

              return (
                <TableRow key={rt.id}>
                  {/* Room Type */}
                  <TableCell className="pl-3 py-3">
                    <div className="flex items-start gap-2.5">
                      <div className="size-12 shrink-0 overflow-hidden rounded border border-border bg-muted">
                        {thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumb}
                            alt={rt.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-base">🛏</div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground">{rt.name}</p>
                        {rt.amenities && rt.amenities.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {rt.amenities.slice(0, 4).map((a) => (
                              <Badge
                                key={a}
                                variant="outline"
                                className="h-auto rounded px-1.5 py-0 text-[10px] leading-4"
                              >
                                {a}
                              </Badge>
                            ))}
                            {rt.amenities.length > 4 && (
                              <span className="text-[10px] text-muted-foreground">
                                +{rt.amenities.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  {/* Guests */}
                  <TableCell>
                    <div className="flex items-center gap-1 text-xs text-foreground">
                      <UsersIcon className="size-3.5 text-muted-foreground" />
                      {rt.capacity}
                    </div>
                  </TableCell>

                  {/* Price per night */}
                  <TableCell>
                    <span className="text-xs font-medium text-foreground">
                      ₹{pricePerNight.toLocaleString('en-IN')}
                    </span>
                  </TableCell>

                  {/* Total */}
                  <TableCell>
                    <span className="text-xs font-semibold text-foreground">
                      ₹{total.toLocaleString('en-IN')}
                    </span>
                  </TableCell>

                  {/* CTA */}
                  <TableCell className="pr-3 text-right">
                    <Button
                      size="sm"
                      className="h-7 min-w-[90px] text-xs"
                      disabled={loadingId === rt.id}
                      onClick={() => handleBookNow(rt)}
                    >
                      {loadingId === rt.id ? (
                        <Loader2Icon className="size-3.5 animate-spin" />
                      ) : (
                        'Book Now'
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <MockPaymentDialog
        open={dialogState.open}
        onOpenChange={(v) => setDialogState((s) => ({ ...s, open: v }))}
        bookingId={dialogState.bookingId}
        roomTypeName={dialogState.roomTypeName}
        checkIn={checkIn}
        checkOut={checkOut}
        nights={nights}
        totalAmount={dialogState.totalAmount}
      />

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  )
}
