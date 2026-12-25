'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Faq } from '@/lib/types'

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null)

  if (!faqs.length) {
    return (
      <div className="empty-state">
        <strong>No questions published yet</strong>
        <p>Call the workshop or send a message and we will help directly.</p>
      </div>
    )
  }

  return (
    <div className="faq-list">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id
        return (
          <div key={faq.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
            <h3>
              <button
                type="button"
                id={`faq-btn-${faq.id}`}
                className="faq-item__btn"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${faq.id}`}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
              >
                <span>{faq.question}</span>
                <span className="faq-item__icon" aria-hidden="true">
                  <Plus size={16} />
                </span>
              </button>
            </h3>
            <div
              id={`faq-panel-${faq.id}`}
              role="region"
              aria-labelledby={`faq-btn-${faq.id}`}
              className="faq-item__panel"
            >
              <div className="faq-item__inner">
                <p className="faq-item__answer">{faq.answer}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
