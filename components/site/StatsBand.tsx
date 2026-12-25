'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

interface Stat {
  value: string
  label: string
}

function parseRating(value: string) {
  const match = value.match(/(\d+(?:\.\d+)?)\s*\/\s*5/)
  return match ? Number(match[1]) : null
}

function parseComeback(value: string) {
  const match = value.match(/<\s*(\d+(?:\.\d+)?)\s*%/)
  return match ? Number(match[1]) : null
}

function StarShape() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.6l2.86 5.8 6.4.93-4.63 4.51 1.09 6.37L12 17.2l-5.72 3.01 1.09-6.37L2.74 9.33l6.4-.93L12 2.6z" />
    </svg>
  )
}

export function StatsBand({ stats }: { stats: Stat[] }) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState(false)
  const [scoreText, setScoreText] = useState('0.0')
  const [comebackText, setComebackText] = useState('0')
  const [trackWidth, setTrackWidth] = useState(100)

  const ratingValue = parseRating(stats.find((stat) => parseRating(stat.value) !== null)?.value ?? '')
  const comebackLimit = parseComeback(
    stats.find((stat) => parseComeback(stat.value) !== null)?.value ?? '',
  )
  const ratingLabel = stats.find((stat) => parseRating(stat.value) !== null)?.label ?? 'Average owner rating'
  const comebackLabel = stats.find((stat) => parseComeback(stat.value) !== null)?.label ?? 'Comeback rate'

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return

    if (typeof IntersectionObserver === 'undefined') {
      setStarted(true)
      setDone(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStarted(true)
            observer.disconnect()
          }
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targetScore = ratingValue ?? 0
    const fromScore = targetScore > 0 ? Math.max(0, Math.floor(targetScore * 10) / 10 - 0.9) : 0
    const limit = comebackLimit ?? 1
    const fromComeback = Math.max(limit + 4, 5)

    if (reduced) {
      setScoreText(targetScore.toFixed(1))
      setComebackText(String(limit))
      setTrackWidth(4)
      setDone(true)
      return
    }

    const duration = 800
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)

      if (ratingValue !== null) {
        setScoreText((fromScore + (targetScore - fromScore) * eased).toFixed(1))
      }
      if (comebackLimit !== null) {
        const current = fromComeback - (fromComeback - limit) * eased
        setComebackText(current <= limit + 0.08 ? String(limit) : String(Math.max(limit, Math.round(current))))
        setTrackWidth(Math.max(4, 100 * (current / fromComeback)))
      }

      if (t < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        if (ratingValue !== null) setScoreText(targetScore.toFixed(1))
        if (comebackLimit !== null) {
          setComebackText(String(limit))
          setTrackWidth(4)
        }
        setDone(true)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [started, ratingValue, comebackLimit])

  if (ratingValue === null && comebackLimit === null) return null

  return (
    <section
      ref={sectionRef}
      className={`ledger${started ? ' is-in' : ''}${done ? ' is-done' : ''}`}
      aria-label="The workshop in numbers"
    >
      <div className="ledger__art" aria-hidden="true">
        <Image src="/images/wireframe-car.webp" alt="" fill sizes="(max-width: 760px) 90vw, 420px" />
      </div>
      <div className="shell">
        <div className="ledger__grid">
          {ratingValue !== null ? (
            <div className="ledger__cell">
              <p className="ledger__value">
                <span>{scoreText}</span>
                <span className="ledger__suffix">/5</span>
              </p>
              <div className="ledger__stars" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((index) => (
                  <span
                    key={index}
                    className="ledger__star"
                    style={{ '--i': index, '--fill': index === 4 ? '90%' : '100%' } as CSSProperties}
                  >
                    <span className="ledger__star-base">
                      <StarShape />
                    </span>
                    <span className="ledger__star-fill">
                      <StarShape />
                    </span>
                  </span>
                ))}
              </div>
              <p className="ledger__caption">
                <strong>{ratingLabel}</strong>
                <span>Counted from verified owners across Lagos.</span>
              </p>
            </div>
          ) : null}

          {comebackLimit !== null ? (
            <div className="ledger__cell">
              <p className="ledger__value">
                <span className="ledger__lt" aria-hidden={!done}>
                  &lt;
                </span>
                <span>{comebackText}</span>
                <span className="ledger__suffix">%</span>
              </p>
              <div className="ledger__meter" aria-hidden="true">
                <span className="ledger__track">
                  <span className="ledger__track-fill" style={{ width: `${trackWidth}%` }} />
                </span>
                <span className="ledger__meter-note">Fewer than 1 in 100 repairs return for the same fault.</span>
              </div>
              <p className="ledger__caption">
                <strong>{comebackLabel}</strong>
                <span>Parts and labour backed for 12 months.</span>
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
