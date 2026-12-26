'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Sparkles, X } from 'lucide-react'

export interface PickerService {
  id: string
  slug: string
  title: string
  startingPrice: string
  duration: string
  popular: boolean
  group: string
}

interface PickerGroup {
  label: string
  popular: boolean
  items: PickerService[]
}

export function ServicePicker({
  id,
  labelId,
  services,
  value,
  onChange,
  popularLabel,
  invalid,
  describedBy,
}: {
  id: string
  labelId: string
  services: PickerService[]
  value: string
  onChange: (id: string) => void
  popularLabel: string
  invalid?: boolean
  describedBy?: string
}) {
  const listboxId = `${id}-listbox`
  const panelId = `${id}-panel`
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const listRef = useRef<HTMLUListElement | null>(null)
  const optionRefs = useRef<Array<HTMLLIElement | null>>([])
  const typeaheadRef = useRef({ text: '', at: 0 })

  const groups = useMemo<PickerGroup[]>(() => {
    const popular = services.filter((service) => service.popular)
    const others = services.filter((service) => !service.popular)
    const output: PickerGroup[] = []
    if (popular.length > 0) {
      output.push({ label: popularLabel || 'Popular services', popular: true, items: popular })
    }
    if (others.length > 0) {
      output.push({ label: 'All services', popular: false, items: others })
    }
    return output
  }, [services, popularLabel])

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups])
  const selected = flat.find((service) => service.id === value) ?? null
  const optionId = (index: number) => `${id}-opt-${flat[index]?.id ?? index}`

  function openPanel(initialIndex?: number) {
    const selectedIndex = flat.findIndex((service) => service.id === value)
    const nextIndex =
      initialIndex !== undefined
        ? Math.max(0, Math.min(flat.length - 1, initialIndex))
        : selectedIndex >= 0
          ? selectedIndex
          : 0
    setActiveIndex(nextIndex)
    setOpen(true)
  }

  function closePanel(returnFocus = false) {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  function select(service: PickerService) {
    onChange(service.id)
    setOpen(false)
    triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const list = listRef.current
    const node = optionRefs.current[activeIndex]
    if (!list || !node) return
    const top = node.offsetTop
    const bottom = top + node.offsetHeight
    if (top < list.scrollTop) list.scrollTop = top - 8
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight + 8
    }
  }, [open, activeIndex])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePanel(true)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const count = flat.length
    if (count === 0) return

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        openPanel()
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % count)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + count) % count)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(count - 1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const service = flat[activeIndex]
      if (service) select(service)
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      closePanel(true)
      return
    }
    if (event.key === 'Tab') {
      setOpen(false)
      return
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now()
      const state = typeaheadRef.current
      const text = now - state.at < 600 ? `${state.text}${event.key}` : event.key
      typeaheadRef.current = { text, at: now }
      const lower = text.toLowerCase()
      const start = activeIndex >= 0 ? activeIndex + 1 : 0
      for (let step = 0; step < count; step += 1) {
        const index = (start + step) % count
        if (flat[index].title.toLowerCase().startsWith(lower)) {
          setActiveIndex(index)
          return
        }
      }
    }
  }

  let optionIndex = -1

  return (
    <div className={`picker${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className="picker__trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={labelId}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        onClick={() => (open ? closePanel() : openPanel())}
        onKeyDown={handleKeyDown}
      >
        <span className="picker__value">
          {selected ? (
            <>
              <span className="picker__value-title">{selected.title}</span>
              <span className="picker__value-meta">
                {selected.startingPrice || 'On assessment'}
              </span>
            </>
          ) : (
            <span className="picker__placeholder">Choose a service…</span>
          )}
        </span>
        <ChevronDown size={18} className="picker__chevron" aria-hidden="true" />
      </button>

      {open ? (
        <div className="picker__scrim" aria-hidden="true" onClick={() => closePanel()} />
      ) : null}

      <div
        id={panelId}
        className="picker__panel"
        hidden={!open}
        role="dialog"
        aria-label="Choose a service"
      >
        <div className="picker__handle" aria-hidden="true" />
        <div className="picker__head">
          <span className="picker__panel-title">Choose a service</span>
          <button
            type="button"
            className="picker__close"
            aria-label="Close service list"
            onClick={() => closePanel(true)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <ul
          id={listboxId}
          ref={listRef}
          role="listbox"
          aria-labelledby={labelId}
          className="picker__list"
        >
          {groups.map((group) => (
            <li key={group.label} role="presentation" className="picker__group">
              <p className={`picker__group-label${group.popular ? ' is-popular' : ''}`} aria-hidden="true">
                {group.popular ? <Sparkles size={13} aria-hidden="true" /> : null}
                {group.label}
              </p>
              <ul role="group" aria-label={group.label}>
                {group.items.map((service) => {
                  optionIndex += 1
                  const index = optionIndex
                  const isSelected = service.id === value
                  const isActive = index === activeIndex
                  return (
                    <li
                      key={service.id}
                      id={optionId(index)}
                      ref={(node) => {
                        optionRefs.current[index] = node
                      }}
                      role="option"
                      aria-selected={isSelected}
                      className={`picker__option${isActive ? ' is-active' : ''}${isSelected ? ' is-selected' : ''}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => select(service)}
                    >
                      <span className="picker__option-mark" aria-hidden="true">
                        {isSelected ? <Check size={15} /> : null}
                      </span>
                      <span className="picker__option-body">
                        <span className="picker__option-title">{service.title}</span>
                        <span className="picker__option-meta">
                          {service.duration ? `${service.duration} · ` : ''}
                          {service.startingPrice || 'On assessment'}
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
