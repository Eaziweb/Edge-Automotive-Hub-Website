import Image from 'next/image'
import type { Vehicle } from '@/lib/types'

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const years =
    vehicle.yearFrom === vehicle.yearTo
      ? `${vehicle.yearFrom}`
      : `${vehicle.yearFrom}–${vehicle.yearTo}`

  return (
    <article className="veh-card">
      <div className="veh-card__img">
        {vehicle.image ? (
          <Image
            src={vehicle.image}
            alt={`${vehicle.make} ${vehicle.model} ${vehicle.bodyType.toLowerCase()}`}
            fill
            sizes="(max-width: 700px) 80vw, 320px"
          />
        ) : null}
      </div>
      <div className="veh-card__body">
        <p className="veh-card__make">{vehicle.make}</p>
        <h3 className="veh-card__model">{vehicle.model}</h3>
        <div className="veh-card__meta">
          <span className="tag">{vehicle.bodyType}</span>
          <span className="tag">{years}</span>
        </div>
        {vehicle.note ? <p className="veh-card__note">{vehicle.note}</p> : null}
      </div>
    </article>
  )
}
