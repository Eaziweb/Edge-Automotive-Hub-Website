import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Reveal } from './Reveal'
import { VehicleCard } from './VehicleCard'
import { t, type LangCode } from '@/lib/i18n'
import type { Vehicle } from '@/lib/types'

export function VehiclesRail({
  vehicles,
  lang = 'en',
}: {
  vehicles: Vehicle[]
  lang?: LangCode
}) {
  if (!vehicles.length) return null

  return (
    <section className="section section--surface" aria-labelledby="vehicles-title">
      <div className="shell">
        <Reveal className="section-head">
          <div>
            <h2 className="display display-md section-head__title" id="vehicles-title">
              Cars we look after.
            </h2>
          </div>
          <div className="section-head__aside">
            <p className="lead">
              From Corollas and Camrys to HiAce buses, Siennas and Hilux pickups — the cars Lagos
              actually drives. If yours is not listed, ask us; chances are we have serviced one.
            </p>
            <Link className="link-arrow" href="/vehicles">
              {t(lang, 'See all vehicles')}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="veh-grid">
          {vehicles.slice(0, 8).map((vehicle, index) => (
            <Reveal key={vehicle.id} delay={Math.min(index, 3) * 60}>
              <VehicleCard vehicle={vehicle} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
