'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Download, Mail, Search, Trash2 } from 'lucide-react'
import { deleteSubscriber, updateSubscriber } from '@/app/admin/actions'
import { AdminPageHead } from '@/components/admin/ui'
import { formatDate } from '@/lib/format'

export interface SubscriberRow {
  id: string
  name: string
  email: string
  source: string
  active: boolean
  createdAt: string
}

export function SubscribersManager({ initial }: { initial: SubscriberRow[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) => [item.name, item.email].join(' ').toLowerCase().includes(term))
  }, [items, query])

  async function toggle(item: SubscriberRow) {
    if (busyId) return
    setBusyId(item.id)
    const result = await updateSubscriber(item.id, { active: !item.active })
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) =>
      previous.map((entry) => (entry.id === item.id ? { ...entry, active: !entry.active } : entry)),
    )
    router.refresh()
  }

  async function remove(item: SubscriberRow) {
    if (busyId) return
    if (!window.confirm(`Remove ${item.email} from the newsletter list?`)) return
    setBusyId(item.id)
    const result = await deleteSubscriber(item.id)
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id))
    router.refresh()
  }

  function exportCsv() {
    const rows = ['name,email,active,subscribed']
    for (const item of items) {
      rows.push(
        [item.name, item.email, item.active ? 'yes' : 'no', item.createdAt.slice(0, 10)]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'edge-newsletter-subscribers.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <AdminPageHead
        title="Newsletter"
        subtitle="People who subscribed to the owner’s list on the homepage. Subscribers receive occasional maintenance tips, offers and announcements."
      >
        <button type="button" className="btn btn-ghost btn-sm" onClick={exportCsv} disabled={!items.length}>
          <Download size={15} aria-hidden="true" />
          Export CSV
        </button>
      </AdminPageHead>

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} subscribers · {items.filter((item) => item.active).length} active
        </p>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search name or email…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search subscribers"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Subscriber</th>
              <th>Source</th>
              <th>Subscribed</th>
              <th>Status</th>
              <th className="adm-table__right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="adm-row">
                    <span className="adm-avatar" aria-hidden="true">
                      <Mail size={15} />
                    </span>
                    <div>
                      <p className="adm-table__main">{item.name}</p>
                      <p className="adm-table__sub">{item.email}</p>
                    </div>
                  </div>
                </td>
                <td>{item.source}</td>
                <td className="adm-nowrap">{formatDate(item.createdAt)}</td>
                <td>
                  <span className={`pill ${item.active ? 'pill--completed' : 'pill--closed'}`}>
                    {item.active ? 'subscribed' : 'unsubscribed'}
                  </span>
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggle(item)}
                      disabled={busyId === item.id}
                    >
                      {item.active ? 'Unsubscribe' : 'Resubscribe'}
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label={`Delete ${item.email}`}
                      onClick={() => remove(item)}
                      disabled={busyId === item.id}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <div className="adm-empty">
            <strong>No subscribers yet</strong>
            <span>Sign-ups from the homepage newsletter section will appear here.</span>
          </div>
        ) : null}
      </div>
    </>
  )
}
