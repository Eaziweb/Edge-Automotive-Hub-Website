'use client'

import { useState } from 'react'
import { FileText, LayoutTemplate, Users } from 'lucide-react'
import { AdminPageHead } from '@/components/admin/ui'
import type { NewsletterSettings } from '@/lib/types'
import { SubscribersPanel } from './newsletter/SubscribersPanel'
import { CampaignsPanel } from './newsletter/CampaignsPanel'
import { SectionPanel } from './newsletter/SectionPanel'
import type { CampaignRow, SubscriberRow } from './newsletter/types'

export type { CampaignRow, SubscriberRow }

type Tab = 'subscribers' | 'campaigns' | 'section'

export function NewsletterManager({
  initialSubscribers,
  initialCampaigns,
  initialContent,
  emailReady,
  adminEmail,
  brandName,
  phone,
}: {
  initialSubscribers: SubscriberRow[]
  initialCampaigns: CampaignRow[]
  initialContent: NewsletterSettings
  emailReady: boolean
  adminEmail: string
  brandName: string
  phone: string
}) {
  const [tab, setTab] = useState<Tab>('subscribers')

  return (
    <>
      <AdminPageHead
        title="Newsletter"
        subtitle="Your owner’s list end to end: subscribers, campaigns you send from here, and the words on the homepage sign-up section. Everything is editable — nothing is hard-coded."
      />

      <div className="adm-tabs" role="group" aria-label="Newsletter sections">
        <button
          type="button"
          className="adm-tab"
          aria-pressed={tab === 'subscribers'}
          onClick={() => setTab('subscribers')}
        >
          <Users size={15} aria-hidden="true" />
          Subscribers
          <span>{initialSubscribers.length}</span>
        </button>
        <button
          type="button"
          className="adm-tab"
          aria-pressed={tab === 'campaigns'}
          onClick={() => setTab('campaigns')}
        >
          <FileText size={15} aria-hidden="true" />
          Campaigns
          <span>{initialCampaigns.length}</span>
        </button>
        <button
          type="button"
          className="adm-tab"
          aria-pressed={tab === 'section'}
          onClick={() => setTab('section')}
        >
          <LayoutTemplate size={15} aria-hidden="true" />
          Homepage section
        </button>
      </div>

      <div className="nl-panel" role="region" aria-label="Newsletter workspace">
        {tab === 'subscribers' ? <SubscribersPanel initial={initialSubscribers} /> : null}
        {tab === 'campaigns' ? (
          <CampaignsPanel
            initial={initialCampaigns}
            emailReady={emailReady}
            adminEmail={adminEmail}
            activeSubscribers={initialSubscribers.filter((subscriber) => subscriber.active).length}
            brandName={brandName}
            phone={phone}
          />
        ) : null}
        {tab === 'section' ? <SectionPanel initial={initialContent} /> : null}
      </div>
    </>
  )
}
