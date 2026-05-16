'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2Icon, CalendarRangeIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import api from '@/lib/axios'

interface Props {
  roomTypeId: string
  roomTypeName: string
}

const INPUT_CLS =
  'h-8 rounded border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring'

const todayStr = new Date().toISOString().slice(0, 10)

export default function InventoryMatrix({ roomTypeId, roomTypeName }: Props) {
  const [startDate, setStartDate] = useState(todayStr)
  const [endDate, setEndDate] = useState(todayStr)
  const [count, setCount] = useState(5)
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select both start and end dates.')
      return
    }
    if (endDate < startDate) {
      toast.error('End date must be on or after start date.')
      return
    }
    if (count < 0) {
      toast.error('Available count cannot be negative.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post<{ upserted: number }>(
        `/inventory/${roomTypeId}/bulk`,
        { startDate, endDate, availableCount: count },
      )
      toast.success(
        `Updated: ${res.data.upserted} date${res.data.upserted !== 1 ? 's' : ''} set to ${count} room${count !== 1 ? 's' : ''}.`,
      )
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to update inventory.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-md border border-border bg-muted/40 p-3">
      <div className="mb-2.5 flex items-center gap-1.5">
        <CalendarRangeIcon className="size-3.5 text-muted-foreground" />
        <p className="text-[11px] font-semibold text-foreground">
          Set Availability — {roomTypeName}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-muted-foreground">Start Date</label>
          <input
            type="date"
            value={startDate}
            min={todayStr}
            onChange={(e) => setStartDate(e.target.value)}
            className={INPUT_CLS}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-muted-foreground">End Date</label>
          <input
            type="date"
            value={endDate}
            min={startDate || todayStr}
            onChange={(e) => setEndDate(e.target.value)}
            className={INPUT_CLS}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-muted-foreground">Rooms Available</label>
          <input
            type="number"
            min={0}
            max={999}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className={`${INPUT_CLS} w-20`}
          />
        </div>
        <Button size="sm" className="h-8 text-xs" onClick={handleSave} disabled={loading}>
          {loading ? <Loader2Icon className="size-3.5 animate-spin" /> : 'Save'}
        </Button>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Sets availability for every day in the selected range (upserts existing records).
      </p>
    </div>
  )
}
