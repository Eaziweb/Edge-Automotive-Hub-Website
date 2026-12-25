'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ServiceIcon } from './ServiceIcon'
import type { Service } from '@/lib/types'

interface ServiceIndexProps {
  services: Service[]
  filterable?: boolean
}

export function ServiceIndex({ services, filterable = false }: ServiceIndexProps) {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(services.map((service) => service.category)))],
    [services],
  )
  const [category, setCategory] = useState('All')

  const visible = category === 'All' ? services : services.filter((service) => service.category === category)

  return (
    <div>
      {filterable ? (
        <div className="filters" role="group" aria-label="Filter services by category">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className="filter-chip"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      <div className="index">
        {visible.map((service) => (
          <Link key={service.id} href={`/services/${service.slug}`} className="index-row">
            <span className="index-row__icon" aria-hidden="true">
              <ServiceIcon name={service.icon} />
            </span>
            <span className="index-row__body">
              <span className="index-row__title">{service.title}</span>
              <span className="index-row__summary">{service.summary}</span>
              <span className="index-row__inline-meta">
                <span>{service.startingPrice}</span>
                <em>{service.duration}</em>
              </span>
            </span>
            <span className="index-row__meta">
              <span className="index-row__price">{service.startingPrice}</span>
              <span className="index-row__duration">{service.duration}</span>
            </span>
            <span className="index-row__arrow" aria-hidden="true">
              <ArrowUpRight size={17} />
            </span>
          </Link>
        ))}
        {visible.length === 0 ? (
          <div className="empty-state">
            <strong>Nothing in this category yet</strong>
            <p>Choose another category or view the full catalogue.</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
