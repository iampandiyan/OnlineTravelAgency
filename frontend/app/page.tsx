import SearchWidget from '@/components/home/SearchWidget'
import { ShieldCheckIcon, StarIcon, HeadphonesIcon, BadgePercentIcon } from 'lucide-react'

const TRUST_BADGES = [
  { icon: ShieldCheckIcon, label: 'Secure Booking', sub: '256-bit SSL protection' },
  { icon: StarIcon, label: '2M+ Properties', sub: 'Worldwide inventory' },
  { icon: HeadphonesIcon, label: '24/7 Support', sub: 'Round-the-clock help' },
  { icon: BadgePercentIcon, label: 'Best Price', sub: 'Price match guarantee' },
]

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative flex min-h-[82vh] flex-col items-center justify-center bg-hero px-4 pb-16 pt-24">
        {/* Background texture overlay */}
        <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-40" />

        <div className="relative z-10 mb-10 text-center">
          <h1 className="mb-3 font-heading text-4xl font-bold tracking-tight text-hero-foreground sm:text-5xl md:text-6xl">
            Find Your Perfect Stay
          </h1>
          <p className="text-base text-hero-foreground/70 sm:text-lg">
            Over 2 million hotels, resorts &amp; homes worldwide — best prices guaranteed
          </p>
        </div>

        <div className="relative z-10 w-full">
          <SearchWidget />
        </div>

        {/* Night count hint */}
        <p className="relative z-10 mt-4 text-xs text-hero-foreground/50">
          Free cancellation on most rooms · No booking fees
        </p>
      </section>

      {/* Trust badges strip */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-4xl grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
          {TRUST_BADGES.map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3 px-6 py-4">
              <Icon className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold text-foreground">{label}</p>
                <p className="text-[11px] text-muted-foreground">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular destinations placeholder */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10">
        <h2 className="mb-4 font-heading text-base font-semibold text-foreground">
          Popular Destinations
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {['Mumbai', 'Delhi', 'Bangalore', 'Goa', 'Jaipur', 'Chennai'].map((city) => (
            <a
              key={city}
              href={`/search?city=${encodeURIComponent(city)}&checkIn=&checkOut=&guests=2`}
              className="flex flex-col items-center justify-center rounded-md border border-border bg-card py-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              {city}
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}
