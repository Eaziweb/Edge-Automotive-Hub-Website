import Link from 'next/link'
import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Reveal } from './Reveal'
import { VehicleCard } from './VehicleCard'
import type { Vehicle } from '@/lib/types'

export function VehiclesRail({ vehicles }: { vehicles: Vehicle[] }) {
  if (!vehicles.length) return null

  const duration = Math.max(36, vehicles.length * 8)
  const group = (hidden: boolean) => (
    <div className="marquee__group" aria-hidden={hidden || undefined}>
      {vehicles.map((vehicle) => (
        <VehicleCard key={`${hidden ? 'b' : 'a'}-${vehicle.id}`} vehicle={vehicle} />
      ))}
    </div>
  )

  return (
    <section className="section section--paper2" aria-labelledby="vehicles-title">
      <div className="shell">
        <Reveal className="section-head">
          <div>
            <p className="kicker">Vehicles</p>
            <h2 className="display display-md section-head__title" id="vehicles-title">
              Cars we look after.
            </h2>
          </div>
          <div className="section-head__aside">
            <p className="lead">
              Sedans, SUVs, pickups, vans, hybrids and EVs — trained across the lot. If yours is not
              listed, ask us; chances are we have serviced one.
            </p>
            <Link className="link-arrow" href="/vehicles">
              See all vehicles
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>

      <div
        className="marquee marquee--vehicles"
        style={{ '--marquee-duration': `${duration}s`, '--marquee-gap': '20px' } as CSSProperties}
      >
        <div className="marquee__track">
          {group(false)}
          {group(true)}
        </div>
      </div>
    </section>
  )
}
