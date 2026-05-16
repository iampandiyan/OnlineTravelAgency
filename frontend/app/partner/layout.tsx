'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Loader2Icon, LayoutDashboardIcon, BuildingIcon, CalendarDaysIcon, LogOutIcon } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/partner', icon: LayoutDashboardIcon, label: 'Dashboard', exact: true },
  { href: '/partner/hotels', icon: BuildingIcon, label: 'My Hotels', exact: false },
  { href: '/partner/bookings', icon: CalendarDaysIcon, label: 'Bookings', exact: false },
] as const

function PartnerSidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()

  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <p className="text-xs font-semibold text-foreground">Partner Portal</p>
        <p className="text-[10px] text-muted-foreground">Hotel Management</p>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {NAV_ITEMS.map(({ href, icon: Icon, label, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 rounded px-3 py-2 text-xs font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-3">
        <button
          onClick={logout}
          className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <LogOutIcon className="size-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'HOTEL_PARTNER')) {
      router.replace('/')
    }
  }, [user, isLoading, router])

  if (isLoading || !user || user.role !== 'HOTEL_PARTNER') {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      <PartnerSidebar />
      <main className="flex flex-1 flex-col overflow-auto bg-muted/30">{children}</main>
    </div>
  )
}
