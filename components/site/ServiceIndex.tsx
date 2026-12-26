'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, Check, ChevronDown, Clock, Search, Star } from 'lucide-react'
import { ServiceIcon } from './ServiceIcon'
import { SERVICE_GROUPS, isAssessment, priceLabel, resolveGroup } from '@/lib/services'
import type { Service, ServiceGroup } from '@/lib/types'

type FilterKey = 'All' | ServiceGroup

const FILTERS: FilterKey[] = ['All', ...SERVICE_GROUPS.map((group) => group.key)]

interface ServiceIndexProps {
  services: Service[]
  filterable?: boolean
}

export function ServiceIndex({ services, filterable = true }: ServiceIndexProps) {
  const [group, setGroup] = useState<FilterKey>('All')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const searchId = useId()

  const counts = useMemo(() => {
    const output: Record<string, number> = {}
    for (const service of services) {
      const key = resolveGroup(service)
      output[key] = (output[key] ?? 0) + 1
    }
    return output
  }, [services])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return services.filter((service) => {
      const matchesGroup = group === 'All' || resolveGroup(service) === group
      if (!matchesGroup) return false
      if (!term) return true
      const haystack = [
        service.title,
        service.category,
        service.summary,
        ...(service.highlights ?? []),
        ...(service.suitableFor ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [services, group, query])

  useEffect(() => {
    const list = listRef.current
    if (!list || typeof IntersectionObserver === 'undefined') return
    if (!window.matchMedia('(max-width: 760px)').matches) return

    const nodes = Array.from(list.querySelectorAll<HTMLElement>('[data-service-id]'))
    if (!nodes.length) return

    const ratios = new Map<Element, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0)
        }
        let best: Element | null = null
        let bestRatio = 0
        ratios.forEach((ratio, node) => {
          if (ratio > bestRatio) {
            bestRatio = ratio
            best = node
          }
        })
        setFocusId(best ? (best as HTMLElement).dataset.serviceId ?? null : null)
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [visible])

  return (
    <div className="svc-index">
      {filterable ? (
        <div className="svc-tools">
          <div className="svc-search">
            <Search size={17} aria-hidden="true" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search auto services…"
              aria-label="Search auto services"
              autoComplete="off"
            />
          </div>
          <div className="filters-wrap">
            <div className="filters filters--scroll" role="group" aria-label="Filter services by category">
              {FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-chip${item === 'Emergency' ? ' filter-chip--emergency' : ''}`}
                  aria-pressed={group === item}
                  onClick={() => setGroup(item)}
                >
                  {item}
                  <span className="filter-chip__count">
                    {item === 'All' ? services.length : (counts[item] ?? 0)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="svc-list" ref={listRef}>
        {visible.map((service) => {
          const open = openId === service.id
          const focused = focusId === service.id
          const serviceGroup = resolveGroup(service)
          const emergency = serviceGroup === 'Emergency'
          return (
            <article
              key={service.id}
              data-service-id={service.id}
              className={`svc${open ? ' is-open' : ''}${focused ? ' is-focus' : ''}${emergency ? ' svc--emergency' : ''}`}
            >
              <button
                type="button"
                className="svc__head"
                aria-expanded={open}
                aria-controls={`svc-panel-${service.id}`}
                onClick={() => setOpenId(open ? null : service.id)}
              >
                <span className="svc__icon" aria-hidden="true">
                  <ServiceIcon name={service.icon} />
                </span>
                <span className="svc__main">
                  <span className="svc__title-row">
                    <span className="svc__title">{service.title}</span>
                    {service.popular ? (
                      <span className="svc__popular">
                        <Star size={11} aria-hidden="true" />
                        Popular
                      </span>
                    ) : null}
                  </span>
                  <span className="svc__summary">{service.summary}</span>
                  <span className="svc__inline-meta">
                    <span className={`price-pill${isAssessment(service) ? ' price-pill--assessment' : ''}`}>
                      {priceLabel(service)}
                    </span>
                    <span className="svc__time">
                      <Clock size={14} aria-hidden="true" />
                      {service.duration || 'Varies by vehicle'}
                    </span>
                  </span>
                </span>
                <span className="svc__meta">
                  <span className={`price-pill${isAssessment(service) ? ' price-pill--assessment' : ''}`}>
                    {priceLabel(service)}
                  </span>
                  <span className="svc__time">
                    <Clock size={14} aria-hidden="true" />
                    {service.duration || 'Varies by vehicle'}
                  </span>
                </span>
                <span className="svc__toggle" aria-hidden="true">
                  <ChevronDown size={18} />
                </span>
              </button>

              <div className="svc__panel" id={`svc-panel-${service.id}`} role="region">
                <div className="svc__inner">
                  <div className="svc__details">
                    {service.description[0] ? (
                      <p className="svc__desc">{service.description[0]}</p>
                    ) : null}
                    {service.highlights.length > 0 ? (
                      <ul className="svc__highlights">
                        {service.highlights.map((item, index) => (
                          <li key={`${item}-${index}`} style={{ '--i': index } as CSSProperties}>
                            <Check size={15} aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="svc__actions">
                      <Link className="btn btn-accent" href={`/book?service=${service.slug}`}>
                        Book this service
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                      <Link className="btn btn-ghost" href={`/services/${service.slug}`}>
                        Full details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )
        })}

        {visible.length === 0 ? (
          <div className="empty-state">
            <strong>No services match that search</strong>
            <p>Try another word or category, or ask us directly on WhatsApp.</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
