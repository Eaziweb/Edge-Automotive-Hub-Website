export interface SubscriberRow {
  id: string
  name: string
  email: string
  source: string
  active: boolean
  createdAt: string
}

export interface CampaignRow {
  id: string
  subject: string
  preview: string
  body: string
  status: 'draft' | 'sending' | 'sent'
  total: number
  sent: number
  failed: number
  pending: number
  createdAt: string
  sentAt: string | null
  createdBy: string
}
