'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms & Availability' },
  { id: 'policies', label: 'Policies' },
] as const

export default function StickySubnav() {
  const [active, setActive] = useState<string>('overview')

  useEffect(() => {
    const onScroll = () => {
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= 120) {
          setActive(SECTIONS[i].id)
          return
        }
      }
      setActive('overview')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="sticky top-12 z-30 border-b border-border bg-card shadow-sm">
      <div className="mx-auto flex max-w-7xl">
        {SECTIONS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className={cn(
              'border-b-2 px-4 py-2.5 text-xs font-medium transition-colors',
              active === id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </a>
        ))}
      </div>
    </div>
  )
}
