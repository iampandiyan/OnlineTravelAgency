'use client'

import Link from 'next/link'
import { BuildingIcon, CalendarDaysIcon, ArrowRightIcon } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export default function PartnerDashboard() {
  const { user } = useAuth()

  return (
    <div className="p-6">
      <h1 className="mb-1 font-heading text-lg font-bold text-foreground">
        Welcome back
      </h1>
      <p className="mb-6 text-xs text-muted-foreground">
        Manage your properties, room types, and reservations from this portal.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/partner/hotels"
          className="flex items-center justify-between rounded-md border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-card"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded border border-border bg-muted">
              <BuildingIcon className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">My Hotels</p>
              <p className="text-[11px] text-muted-foreground">
                Add and manage your properties
              </p>
            </div>
          </div>
          <ArrowRightIcon className="size-3.5 text-muted-foreground" />
        </Link>

        <Link
          href="/partner/bookings"
          className="flex items-center justify-between rounded-md border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-card"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded border border-border bg-muted">
              <CalendarDaysIcon className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Bookings</p>
              <p className="text-[11px] text-muted-foreground">
                View guest reservations
              </p>
            </div>
          </div>
          <ArrowRightIcon className="size-3.5 text-muted-foreground" />
        </Link>
      </div>
    </div>
  )
}
