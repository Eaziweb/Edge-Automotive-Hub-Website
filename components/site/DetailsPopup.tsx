'use client'

import { useEffect, useState } from 'react'

export interface PopupItem {
  title: string
  body?: string
  code?: string
}

interface Details {
  call: string
  chat: string
  quote: null | {
    vehicle: string; service: string; description: string; status: string
    estimate: string; notes: string; photos: string[]
  }
}

export function DetailsPopup({ item, onClose }: { item: PopupItem; onClose: () => void }) {
  const [data, setData] = useState<Details | null>(null)
  const [loading, setLoading] = useState(true)
  const code = item.code ?? item.body?.concat(' ', item.title).match(/\b[A-Z]{2}-?[A-Z0-9]{4,}\b/)?.[0] ??
    item.title.match(/\b[A-Z]{2}-?[A-Z0-9]{4,}\b/)?.[0] ?? ''

  useEffect(() => {
    fetch(`/api/account/quote-details?code=${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .then((r) => r.ok && setData(r))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [code])

  const quote = data?.quote

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 150, background: 'rgba(0,0,0,.55)', display: 'grid', placeItems: 'center', padding: 16 }}>
      <div role="dialog" aria-modal="true" aria-label={item.title} onClick={(e) => e.stopPropagation()}
        style={{ background: '#fff', borderRadius: 12, padding: 20, width: 'min(520px, 100%)', maxHeight: '85dvh', overflowY: 'auto', display: 'grid', gap: 12 }}>
        <h2 style={{ fontSize: '1.3rem' }}>{item.title}</h2>
        {item.body ? <p>{item.body}</p> : null}
        {loading ? <p className="muted">Loading…</p> : null}
        {quote ? (
          <>
            <p><strong>{quote.vehicle}</strong> · {quote.service} · {quote.status}</p>
            {quote.estimate ? <p>Price: <strong>{quote.estimate}</strong></p> : null}
            {quote.notes ? <p style={{ whiteSpace: 'pre-wrap' }}>{quote.notes}</p> : null}
            <p className="muted">Your description: {quote.description}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {quote.photos.map((src) => (
                <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                  {/* Deleted images disappear quietly. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" width={96} height={76} style={{ objectFit: 'cover' }}
                    onError={(e) => { e.currentTarget.parentElement!.style.display = 'none' }} />
                </a>
              ))}
            </div>
          </>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {data ? (
            <>
              <a className="btn btn-accent btn-sm" href={data.chat} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              <a className="btn btn-ghost btn-sm" href={data.call}>Call us</a>
            </>
          ) : null}
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
