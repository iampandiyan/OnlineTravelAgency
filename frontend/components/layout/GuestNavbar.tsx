'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { PhoneIcon, LogOutIcon, UserIcon } from 'lucide-react'
import AuthDialog from '@/components/auth/AuthDialog'

export default function GuestNavbar() {
  const { user, logout } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-hero text-hero-foreground">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-1.5 font-heading text-lg font-bold tracking-tight text-hero-foreground"
        >
          <span className="text-primary-foreground opacity-90">✈</span>
          TravelNest
        </Link>

        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <span className="flex items-center gap-1.5 text-xs text-hero-foreground/70">
                <UserIcon className="size-3.5" />
                {user.role === 'HOTEL_PARTNER' ? 'Partner' : 'Guest'}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1.5 text-xs text-hero-foreground hover:bg-hero-foreground/10"
                onClick={logout}
              >
                <LogOutIcon className="size-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-hero-foreground hover:bg-hero-foreground/10"
                onClick={() => setAuthOpen(true)}
              >
                Sign In
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setAuthOpen(true)}
              >
                Register
              </Button>
            </>
          )}
        </nav>
      </div>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </header>
  )
}
