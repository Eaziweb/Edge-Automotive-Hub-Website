'use client'

import Image from 'next/image'
import { useEffect, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Drawer({
  open,
  title,
  kicker,
  onClose,
  children,
  footer,
}: {
  open: boolean
  title: string
  kicker?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  return (
    <>
      <div
        className={`adm-drawer-overlay ${open ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        className={`adm-drawer ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-hidden={!open}
      >
        <header className="adm-drawer__head">
          <div>
            {kicker ? <p className="adm-drawer__kicker">{kicker}</p> : null}
            <h2 className="adm-drawer__title">{title}</h2>
          </div>
          <button type="button" className="adm-iconbtn" aria-label="Close panel" onClick={onClose}>
            <X size={17} aria-hidden="true" />
          </button>
        </header>
        <div className="adm-drawer__body">{children}</div>
        {footer ? <footer className="adm-drawer__foot">{footer}</footer> : null}
      </aside>
    </>
  )
}

export function ImageField({
  label,
  value,
  onChange,
  folder,
  variant = 'wide',
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  folder: string
  variant?: 'wide' | 'logo'
  hint?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function upload(file: File | null | undefined) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', folder)
      const response = await fetch('/api/upload', { method: 'POST', body: form })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        setError(data?.error || 'Upload failed. You can paste a /images/… path instead.')
        return
      }
      onChange(data.url as string)
    } catch {
      setError('Upload failed. Check your connection and try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="adm-file">
        {value ? (
          <div className={`adm-file__preview ${variant === 'logo' ? 'adm-file__preview--logo' : ''}`}>
            <Image
              src={value}
              alt=""
              fill
              sizes="320px"
              unoptimized={value.endsWith('.svg')}
            />
          </div>
        ) : null}
        <div className="adm-file__controls">
          <label className="btn btn-ghost btn-sm adm-file__upload">
            {uploading ? 'Uploading…' : 'Upload to Cloudinary'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={uploading}
              onChange={(event) => {
                void upload(event.target.files?.[0])
                event.currentTarget.value = ''
              }}
            />
          </label>
          {value ? (
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onChange('')}>
              Remove
            </button>
          ) : null}
        </div>
        <input
          className="input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/images/… or https://res.cloudinary.com/…"
          aria-label={`${label} image path or URL`}
        />
        {hint ? <p className="field-hint">{hint}</p> : null}
        {error ? (
          <p className="form-note" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function AdminPageHead({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <header className="adm-pagehead">
      <div>
        <h1 className="adm-title">{title}</h1>
        {subtitle ? <p className="adm-sub">{subtitle}</p> : null}
      </div>
      {children ? <div className="adm-pagehead__actions">{children}</div> : null}
    </header>
  )
}

export function StatusPill({ status }: { status: string }) {
  const label = status.replace(/_/g, ' ')
  return <span className={`pill pill--${status}`}>{label}</span>
}

export function TextListEditor({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  hint?: string
}) {
  const [text, setText] = useState(value.join('\n'))

  return (
    <div className="field">
      <label>
        {label}
        {hint ? <span className="field-hint"> — {hint}</span> : null}
      </label>
      <textarea
        className="textarea"
        value={text}
        placeholder={placeholder}
        onChange={(event) => {
          const next = event.target.value
          setText(next)
          onChange(
            next
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean),
          )
        }}
      />
    </div>
  )
}

export function ParagraphsEditor({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  hint?: string
}) {
  const [text, setText] = useState(value.join('\n\n'))

  return (
    <div className="field">
      <label>
        {label}
        {hint ? <span className="field-hint"> — {hint}</span> : null}
      </label>
      <textarea
        className="textarea"
        style={{ minHeight: 160 }}
        value={text}
        onChange={(event) => {
          const next = event.target.value
          setText(next)
          onChange(
            next
              .split(/\n\s*\n/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean),
          )
        }}
      />
    </div>
  )
}
