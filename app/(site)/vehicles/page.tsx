import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getSettings, getVehicles } from '@/lib/data'
import { Reveal } from '@/components/site/Reveal'
import { VehicleCard } from '@/components/site/VehicleCard'
import { CtaBand } from '@/components/site/CtaBand'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Vehicles we service',
  description:
    'Sedans, SUVs, pickups, hatchbacks, vans, hybrids and EVs — see the makes and models our technicians look after, then book a slot or ask about yours.',
}

export default async function VehiclesPage() {
  const [settings, vehicles] = await Promise.all([getSettings(), getVehicles()])

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Vehicles</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line display--outline">Cars we</span>
            <span className="line">look after.</span>
          </h1>
          <p className="lead page-head__sub">
            Our bays handle everything from compact hatchbacks to commercial vans — petrol, diesel,
            hybrid and electric. Here are some of the models owners bring us most.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <p className="kicker">The forecourt</p>
              <h2 className="display display-md section-head__title">Common makes &amp; models.</h2>
            </div>
            <div className="section-head__aside">
              <p className="lead">
                Each vehicle is backed by the right scan tools, service schedules and parts supply.
                Do not see yours? We almost certainly work on it.
              </p>
            </div>
          </Reveal>

          {vehicles.length > 0 ? (
            <Reveal className="veh-grid">
              {vehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </Reveal>
          ) : (
            <div className="empty-state">
              <strong>Vehicle list coming soon</strong>
              <p>We still service all makes and models — send us your vehicle details.</p>
            </div>
          )}

          <div className="veh-note">
            <p>
              <strong>Your car not on the list?</strong> Tell us the make, model and year. If we need
              specialist tooling we do not carry, we will say so and point you to someone trusted.
            </p>
            <Link className="btn btn-ghost btn-sm" href="/quote">
              Ask about your car
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  )
}
