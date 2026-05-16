'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Loader2Icon, UploadIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import api from '@/lib/axios'
import type { RoomTypeResult } from '@/types/hotel'

interface Props {
  hotelId: string
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: (rt: RoomTypeResult) => void
}

const FIELD_CLS =
  'w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring'

export default function AddRoomTypeDialog({ hotelId, open, onOpenChange, onCreated }: Props) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', capacity: '2', basePrice: '', amenities: '' })
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.basePrice) {
      toast.error('Room name and price are required.')
      return
    }
    const basePrice = Number(form.basePrice)
    if (isNaN(basePrice) || basePrice <= 0) {
      toast.error('Enter a valid price per night.')
      return
    }
    setLoading(true)
    try {
      // Step 1: Create room type (JSON)
      const amenities = form.amenities
        ? form.amenities.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined

      const res = await api.post<RoomTypeResult>(`/room-types/${hotelId}`, {
        name: form.name.trim(),
        capacity: Number(form.capacity),
        basePrice,
        amenities,
      })
      const newRoomType = res.data

      // Step 2: Upload images if selected (multipart/form-data)
      const files = fileRef.current?.files
      if (files && files.length > 0) {
        const formData = new FormData()
        Array.from(files).forEach((file) => formData.append('images', file))
        const imgRes = await api.post<RoomTypeResult>(
          `/room-types/${newRoomType.id}/images`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } },
        )
        onCreated(imgRes.data)
      } else {
        onCreated(newRoomType)
      }

      toast.success(`"${newRoomType.name}" added successfully.`)
      onOpenChange(false)
      setForm({ name: '', capacity: '2', basePrice: '', amenities: '' })
      if (fileRef.current) fileRef.current.value = ''
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to add room type.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add Room Type</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
              Room Name *
            </label>
            <Input placeholder="e.g. Deluxe King Room" value={form.name} onChange={set('name')} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                Capacity (guests)
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                className={FIELD_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                Price / Night (₹) *
              </label>
              <input
                type="number"
                min={0}
                step={1}
                placeholder="2499"
                value={form.basePrice}
                onChange={(e) => setForm((f) => ({ ...f, basePrice: e.target.value }))}
                className={FIELD_CLS}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
              Amenities (comma-separated)
            </label>
            <Input
              placeholder="WiFi, AC, Pool, Breakfast"
              value={form.amenities}
              onChange={set('amenities')}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
              Room Images
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-3 py-2.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
              <UploadIcon className="size-3.5" />
              <span>Click to select images (jpeg, png, webp · max 5 MB each)</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <DialogFooter showCloseButton>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? <Loader2Icon className="size-3.5 animate-spin" /> : 'Add Room Type'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
