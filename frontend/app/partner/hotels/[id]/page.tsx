'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { PlusIcon, ChevronLeftIcon, UsersIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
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
import AddRoomTypeDialog from '@/components/partner/AddRoomTypeDialog'
import InventoryMatrix from '@/components/partner/InventoryMatrix'
import api from '@/lib/axios'
import type { HotelDetail, RoomTypeResult } from '@/types/hotel'

const BACKEND = 'http://localhost:3001'

export default function HotelManagementPage() {
  const { id } = useParams<{ id: string }>()

  const [hotel, setHotel] = useState<HotelDetail | null>(null)
  const [roomTypes, setRoomTypes] = useState<RoomTypeResult[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [expandedInventory, setExpandedInventory] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    Promise.all([
      api.get<HotelDetail>(`/hotels/${id}`),
      api.get<RoomTypeResult[]>(`/room-types/hotel/${id}`),
    ])
      .then(([hotelRes, rtRes]) => {
        setHotel(hotelRes.data)
        setRoomTypes(rtRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const toggleInventory = (rtId: string) =>
    setExpandedInventory((prev) => (prev === rtId ? null : rtId))

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-4">
        <Link
          href="/partner/hotels"
          className="mb-2 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <ChevronLeftIcon className="size-3" /> My Hotels
        </Link>
        {loading ? (
          <Skeleton className="h-5 w-48" />
        ) : (
          <h1 className="font-heading text-base font-bold text-foreground">
            {hotel?.name ?? 'Hotel Management'}
            {hotel && (
              <span className="ml-2 font-normal text-muted-foreground text-xs">
                — {hotel.city}
              </span>
            )}
          </h1>
        )}
      </div>

      {/* Room Types section */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-foreground">
          Room Types
          {!loading && (
            <span className="ml-1 font-normal text-muted-foreground">
              ({roomTypes.length})
            </span>
          )}
        </h2>
        <Button
          size="sm"
          className="h-7 gap-1.5 text-xs"
          onClick={() => setAddOpen(true)}
          disabled={loading || !hotel}
        >
          <PlusIcon className="size-3.5" />
          Add Room Type
        </Button>
      </div>

      <div className="overflow-hidden rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[260px] pl-3 text-xs">Room Type</TableHead>
              <TableHead className="text-xs">Guests</TableHead>
              <TableHead className="text-xs">Price / Night</TableHead>
              <TableHead className="text-xs">Amenities</TableHead>
              <TableHead className="pr-3 text-right text-xs">Inventory</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="pl-3"><Skeleton className="h-3.5 w-36" /></TableCell>
                  <TableCell><Skeleton className="h-3.5 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-3.5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-3.5 w-28" /></TableCell>
                  <TableCell className="pr-3 text-right"><Skeleton className="ml-auto h-6 w-24 rounded" /></TableCell>
                </TableRow>
              ))
            ) : roomTypes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-xs text-muted-foreground">
                  No room types yet. Add one to start managing inventory.
                </TableCell>
              </TableRow>
            ) : (
              roomTypes.map((rt) => {
                const thumb = rt.images?.[0]
                  ? `${BACKEND}/uploads/rooms/${rt.images[0]}`
                  : null
                const isExpanded = expandedInventory === rt.id

                return (
                  <>
                    <TableRow key={rt.id}>
                      <TableCell className="pl-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="size-10 shrink-0 overflow-hidden rounded border border-border bg-muted">
                            {thumb ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={thumb} alt={rt.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm">🛏</div>
                            )}
                          </div>
                          <span className="text-xs font-medium text-foreground">{rt.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs text-foreground">
                          <UsersIcon className="size-3 text-muted-foreground" />
                          {rt.capacity}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground">
                        ₹{Number(rt.basePrice).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(rt.amenities ?? []).slice(0, 3).map((a) => (
                            <Badge
                              key={a}
                              variant="outline"
                              className="h-auto rounded px-1.5 py-0 text-[10px] leading-4"
                            >
                              {a}
                            </Badge>
                          ))}
                          {(rt.amenities?.length ?? 0) > 3 && (
                            <span className="text-[10px] text-muted-foreground">
                              +{(rt.amenities?.length ?? 0) - 3}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="pr-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 gap-1 text-[11px]"
                          onClick={() => toggleInventory(rt.id)}
                        >
                          {isExpanded ? (
                            <><ChevronUpIcon className="size-3" /> Hide</>
                          ) : (
                            <><ChevronDownIcon className="size-3" /> Set Inventory</>
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>

                    {/* Inline Inventory Matrix */}
                    {isExpanded && (
                      <TableRow key={`${rt.id}-inv`} className="hover:bg-transparent">
                        <TableCell colSpan={5} className="px-3 pb-3 pt-0">
                          <InventoryMatrix
                            roomTypeId={rt.id}
                            roomTypeName={rt.name}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {hotel && (
        <AddRoomTypeDialog
          hotelId={hotel.id}
          open={addOpen}
          onOpenChange={setAddOpen}
          onCreated={(rt) => setRoomTypes((prev) => [...prev, rt])}
        />
      )}
    </div>
  )
}
