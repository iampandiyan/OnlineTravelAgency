'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PlusIcon, ArrowRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import CreateHotelDialog from '@/components/partner/CreateHotelDialog'
import api from '@/lib/axios'
import type { HotelDetail } from '@/types/hotel'

function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? 'default' : 'outline'} className="rounded text-[10px]">
      {active ? 'Active' : 'Inactive'}
    </Badge>
  )
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="text-xs text-yellow-500">
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </span>
  )
}

export default function PartnerHotelsPage() {
  const [hotels, setHotels] = useState<HotelDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    api.get<HotelDetail[]>('/hotels/my-hotels')
      .then((r) => setHotels(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-base font-bold text-foreground">My Hotels</h1>
          <p className="text-xs text-muted-foreground">{hotels.length} propert{hotels.length === 1 ? 'y' : 'ies'}</p>
        </div>
        <Button size="sm" className="h-7 gap-1.5 text-xs" onClick={() => setDialogOpen(true)}>
          <PlusIcon className="size-3.5" />
          Add Hotel
        </Button>
      </div>

      <div className="overflow-hidden rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="pl-3 text-xs">Hotel Name</TableHead>
              <TableHead className="text-xs">City</TableHead>
              <TableHead className="text-xs">Stars</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="pr-3 text-right text-xs">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="pl-3"><Skeleton className="h-3.5 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-3.5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-3.5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-14 rounded" /></TableCell>
                  <TableCell className="pr-3 text-right"><Skeleton className="ml-auto h-6 w-16 rounded" /></TableCell>
                </TableRow>
              ))
            ) : hotels.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-xs text-muted-foreground">
                  No hotels yet. Click "Add Hotel" to list your first property.
                </TableCell>
              </TableRow>
            ) : (
              hotels.map((hotel) => (
                <TableRow key={hotel.id}>
                  <TableCell className="pl-3">
                    <p className="text-xs font-medium text-foreground">{hotel.name}</p>
                    {hotel.address && (
                      <p className="text-[10px] text-muted-foreground">{hotel.address}</p>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-foreground">{hotel.city}</TableCell>
                  <TableCell><StarDisplay rating={hotel.starRating} /></TableCell>
                  <TableCell><StatusBadge active={hotel.isActive} /></TableCell>
                  <TableCell className="pr-3 text-right">
                    <Button asChild variant="outline" size="sm" className="h-6 gap-1 text-[11px]">
                      <Link href={`/partner/hotels/${hotel.id}`}>
                        Manage
                        <ArrowRightIcon className="size-3" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <CreateHotelDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreated={(h) => setHotels((prev) => [h, ...prev])}
      />
    </div>
  )
}
