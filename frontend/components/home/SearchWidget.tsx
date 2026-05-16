'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { CalendarIcon, MapPinIcon, UsersIcon, SearchIcon, MinusIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'

export default function SearchWidget() {
  const router = useRouter()
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const [city, setCity] = useState('')
  const [checkIn, setCheckIn] = useState<Date | undefined>(today)
  const [checkOut, setCheckOut] = useState<Date | undefined>(tomorrow)
  const [guests, setGuests] = useState(2)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [checkOutOpen, setCheckOutOpen] = useState(false)

  const handleSearch = () => {
    if (!city.trim() || !checkIn || !checkOut) return
    const params = new URLSearchParams({
      city: city.trim(),
      checkIn: format(checkIn, 'yyyy-MM-dd'),
      checkOut: format(checkOut, 'yyyy-MM-dd'),
      guests: String(guests),
    })
    router.push(`/search?${params.toString()}`)
  }

  return (
    <div className="flex w-full max-w-4xl flex-col gap-0 overflow-hidden rounded-md border border-border bg-card shadow-md sm:flex-row">
      {/* City */}
      <div className="flex flex-1 items-center gap-2 border-b border-border px-3 py-2.5 sm:border-b-0 sm:border-r">
        <MapPinIcon className="size-4 shrink-0 text-muted-foreground" />
        <div className="flex flex-1 flex-col">
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Destination
          </span>
          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City, region, hotel name"
            className="h-auto border-0 p-0 text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/60"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
      </div>

      {/* Check-in */}
      <Popover open={checkInOpen} onOpenChange={setCheckInOpen}>
        <PopoverTrigger asChild>
          <button className="flex items-center gap-2 border-b border-border px-3 py-2.5 text-left hover:bg-muted/50 sm:border-b-0 sm:border-r sm:w-44">
            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Check-in
              </span>
              <span className={cn('text-sm', !checkIn && 'text-muted-foreground')}>
                {checkIn ? format(checkIn, 'd MMM yyyy') : 'Select date'}
              </span>
            </div>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={checkIn}
            onSelect={(d) => {
              setCheckIn(d)
              if (d && checkOut && d >= checkOut) {
                const next = new Date(d)
                next.setDate(next.getDate() + 1)
                setCheckOut(next)
              }
              setCheckInOpen(false)
            }}
            disabled={{ before: today }}
          />
        </PopoverContent>
      </Popover>

      {/* Check-out */}
      <Popover open={checkOutOpen} onOpenChange={setCheckOutOpen}>
        <PopoverTrigger asChild>
          <button className="flex items-center gap-2 border-b border-border px-3 py-2.5 text-left hover:bg-muted/50 sm:border-b-0 sm:border-r sm:w-44">
            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Check-out
              </span>
              <span className={cn('text-sm', !checkOut && 'text-muted-foreground')}>
                {checkOut ? format(checkOut, 'd MMM yyyy') : 'Select date'}
              </span>
            </div>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={checkOut}
            onSelect={(d) => {
              setCheckOut(d)
              setCheckOutOpen(false)
            }}
            disabled={{ before: checkIn ?? today }}
          />
        </PopoverContent>
      </Popover>

      {/* Guests */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5 sm:border-b-0 sm:border-r sm:w-36">
        <UsersIcon className="size-4 shrink-0 text-muted-foreground" />
        <div className="flex flex-1 flex-col">
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Guests
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="flex size-5 items-center justify-center rounded border border-border bg-background hover:bg-muted"
            >
              <MinusIcon className="size-3" />
            </button>
            <span className="w-5 text-center text-sm font-medium">{guests}</span>
            <button
              onClick={() => setGuests((g) => Math.min(20, g + 1))}
              className="flex size-5 items-center justify-center rounded border border-border bg-background hover:bg-muted"
            >
              <PlusIcon className="size-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Search button */}
      <Button
        onClick={handleSearch}
        disabled={!city.trim() || !checkIn || !checkOut}
        className="m-0 rounded-none px-6 py-2.5 text-sm font-semibold"
        size="lg"
      >
        <SearchIcon className="size-4" />
        Search
      </Button>
    </div>
  )
}
