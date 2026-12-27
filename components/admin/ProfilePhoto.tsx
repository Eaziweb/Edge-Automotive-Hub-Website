'use client'

import { useEffect, useState } from 'react'

export function ProfilePhoto({ fallback }: { fallback: string }) {
  const [image, setImage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/avatar')
      .then((r) => r.json())
      .then((r) => r.ok && setImage(r.image))
      .catch(() => {})
  }, [])

  async function save(url: string) {
    const result = await fetch('/api/admin/avatar', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    }).then((r) => r.json())
    if (!result.ok) throw new Error(result.error)
    setImage(url)
  }

  async function run(task: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await task()
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Could not update the photo.')
    } finally {
      setBusy(false)
    }
  }

  function upload(file?: File) {
    if (!file) return
    void run(async () => {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', 'avatars')
      const result = await fetch('/api/upload', { method: 'POST', body: form }).then((r) => r.json())
      if (!result.ok) throw new Error(result.error)
      await save(result.url)
    })
  }

  const linkStyle = { background: 'none', border: 0, padding: 0, color: '#fff', textDecoration: 'underline', fontSize: '0.72rem', cursor: 'pointer' }

  return (
    <span style={{ display: 'grid', justifyItems: 'center', gap: 4, flex: 'none' }}>
      <label className="adm-avatar" style={{ overflow: 'hidden', cursor: 'pointer' }} title="Change profile picture">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Your profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          fallback
        )}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy}
          onChange={(e) => {
            upload(e.target.files?.[0])
            e.target.value = ''
          }} />
      </label>
      {image ? (
        <button type="button" style={linkStyle} disabled={busy} onClick={() => void run(() => save(''))}>
          Remove
        </button>
      ) : null}
      {busy ? <span role="status">Saving…</span> : null}
      {error ? <span role="alert">{error}</span> : null}
    </span>
  )
}
