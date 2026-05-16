'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuth } from '@/context/AuthContext'
import api from '@/lib/axios'
import { countNights, formatDate } from '@/lib/date-utils'

interface TripRoomType {
  id: string
  name: string
  hotel: { id: string; name: string; city: string }
}

interface Trip {
  id: string
  roomTypeId: string
  checkInDate: string
  checkOutDate: string
  totalAmount: number | string
  status: string
  paymentReference: string | null
  createdAt: string
  roomType: TripRoomType | null
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  CONFIRMED: 'default',
  PENDING: 'secondary',
  PAYMENT_FAILED: 'destructive',
  CANCELLED: 'outline',
  COMPLETED: 'default',
}

export default function MyTripsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user || user.role !== 'GUEST') {
      router.replace('/')
      return
    }
    api.get<Trip[]>('/bookings/my-trips')
      .then((r) => setTrips(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user, authLoading, router])

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Skeleton className="h-4 w-32" />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-base font-bold text-foreground">My Trips</h1>
          <p className="text-xs text-muted-foreground">
            {loading ? 'Loading…' : `${trips.length} booking${trips.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="h-7 text-xs">
          <Link href="/">Search More Hotels</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="pl-3 text-xs">Hotel</TableHead>
              <TableHead className="text-xs">Room</TableHead>
              <TableHead className="text-xs">Check-in</TableHead>
              <TableHead className="text-xs">Check-out</TableHead>
              <TableHead className="text-xs">Nights</TableHead>
              <TableHead className="text-xs">Total</TableHead>
              <TableHead className="pr-3 text-xs">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <TableCell key={j} className={j === 0 ? 'pl-3' : j === 6 ? 'pr-3' : ''}>
                      <Skeleton className="h-3.5 w-24" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : trips.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center">
                  <p className="text-sm font-medium text-foreground">No trips yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Book your first hotel to see it here.
                  </p>
                  <Button asChild size="sm" className="mt-3 h-7 text-xs">
                    <Link href="/">Find Hotels</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              trips.map((trip) => {
                const nights = countNights(trip.checkInDate, trip.checkOutDate)
                return (
                  <TableRow key={trip.id}>
                    <TableCell className="pl-3">
                      <p className="text-xs font-medium text-foreground">
                        {trip.roomType?.hotel?.name ?? '—'}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {trip.roomType?.hotel?.city}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-foreground">
                      {trip.roomType?.name ?? '—'}
                    </TableCell>
                    <TableCell className="text-xs text-foreground">
                      {formatDate(trip.checkInDate)}
                    </TableCell>
                    <TableCell className="text-xs text-foreground">
                      {formatDate(trip.checkOutDate)}
                    </TableCell>
                    <TableCell className="text-xs text-foreground">{nights}</TableCell>
                    <TableCell className="text-xs font-medium text-foreground">
                      ₹{Number(trip.totalAmount).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="pr-3">
                      <Badge
                        variant={STATUS_VARIANT[trip.status] ?? 'outline'}
                        className="rounded text-[10px]"
                      >
                        {trip.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
