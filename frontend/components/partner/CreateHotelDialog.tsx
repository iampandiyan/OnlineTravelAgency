'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2Icon } from 'lucide-react'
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
import type { HotelDetail } from '@/types/hotel'

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: (hotel: HotelDetail) => void
}

const FIELD_CLS =
  'w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring'

export default function CreateHotelDialog({ open, onOpenChange, onCreated }: Props) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    city: '',
    starRating: '3',
    address: '',
    description: '',
    policies: '',
  })

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.city.trim()) {
      toast.error('Hotel name and city are required.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post<HotelDetail>('/hotels', {
        name: form.name.trim(),
        city: form.city.trim(),
        starRating: Number(form.starRating),
        address: form.address.trim() || undefined,
        description: form.description.trim() || undefined,
        policies: form.policies.trim() || undefined,
      })
      toast.success(`"${res.data.name}" created successfully.`)
      onCreated(res.data)
      onOpenChange(false)
      setForm({ name: '', city: '', starRating: '3', address: '', description: '', policies: '' })
    } catch {
      toast.error('Failed to create hotel. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Hotel</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Hotel Name *</label>
              <Input placeholder="e.g. The Grand Palace" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">City *</label>
              <Input placeholder="e.g. Mumbai" value={form.city} onChange={set('city')} />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Star Rating</label>
              <select value={form.starRating} onChange={set('starRating')} className={FIELD_CLS}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <option key={s} value={s}>{s} Star{s > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Address</label>
              <Input placeholder="Street address" value={form.address} onChange={set('address')} />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Description</label>
              <textarea
                rows={2}
                placeholder="Brief description of your property…"
                value={form.description}
                onChange={set('description')}
                className={`${FIELD_CLS} resize-none`}
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Policies</label>
              <textarea
                rows={2}
                placeholder="Check-in time, cancellation policy…"
                value={form.policies}
                onChange={set('policies')}
                className={`${FIELD_CLS} resize-none`}
              />
            </div>
          </div>
        </div>

        <DialogFooter showCloseButton>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? <Loader2Icon className="size-3.5 animate-spin" /> : 'Create Hotel'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
