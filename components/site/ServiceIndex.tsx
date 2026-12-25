'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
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
  const [preview, setPreview] = useState<Service | null>(null)
  const previewRef = useRef<HTMLDivElement | null>(null)

  const visible = category === 'All' ? services : services.filter((service) => service.category === category)

  const canPreview = () =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 901px)').matches

  const movePreview = (event: React.PointerEvent<HTMLAnchorElement>) => {
    const node = previewRef.current
    if (!node) return
    node.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) rotate(-2deg)`
  }

  const handleEnter = (service: Service, event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse' || !canPreview()) return
    movePreview(event)
    setPreview(service)
  }

  const handleMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse') return
    movePreview(event)
  }

  const handleLeave = () => setPreview(null)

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
              onClick={() => {
                setCategory(item)
                setPreview(null)
              }}
            >
              {item}
              {item !== 'All' ? (
                <span aria-hidden="true">
                  {' '}
                  · {services.filter((service) => service.category === item).length}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}

      <div className="index">
        {visible.map((service, index) => (
          <Link
            key={service.id}
            href={`/services/${service.slug}`}
            className="index-row"
            onPointerEnter={(event) => handleEnter(service, event)}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            onBlur={handleLeave}
          >
            <span className="index-row__num" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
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

      <div
        ref={previewRef}
        className={`index-preview ${preview ? 'is-on' : ''}`}
        aria-hidden="true"
      >
        {preview ? (
          <>
            <div className="index-preview__frame">
              {preview.image ? (
                <Image src={preview.image} alt="" fill sizes="286px" />
              ) : null}
            </div>
            <span className="index-preview__tag">{preview.category}</span>
          </>
        ) : null}
      </div>
    </div>
  )
}
