import type { ReactNode } from 'react'

function Glyph({ children, viewBox = '0 0 24 24' }: { children: ReactNode; viewBox?: string }) {
  return (
    <svg
      viewBox={viewBox}
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
      className="social-glyph"
    >
      {children}
    </svg>
  )
}

export function SocialIcon({ label }: { label: string }) {
  switch (label.toLowerCase()) {
    case 'instagram':
      return (
        <Glyph>
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.1" cy="6.9" r="1.15" fill="currentColor" />
        </Glyph>
      )
    case 'facebook':
      return (
        <Glyph>
          <path
            d="M13.6 20.5v-6.9h2.3l.4-2.8h-2.7V9c0-.8.3-1.4 1.4-1.4h1.4V5.1c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2.2H8.5v2.8h2.3v6.9h2.8Z"
            fill="currentColor"
          />
        </Glyph>
      )
    case 'x':
      return (
        <Glyph>
          <path
            d="M4 4h4.3l4.1 5.5L16.9 4h2.6l-5.9 6.9L20.2 20h-4.3l-4.4-5.9L6.6 20H4l6.3-7.4L4 4Z"
            fill="currentColor"
          />
        </Glyph>
      )
    case 'tiktok':
      return (
        <Glyph>
          <path
            d="M14.2 3.5c.4 2.4 1.9 3.9 4.3 4.2v2.8c-1.6 0-3-.5-4.3-1.4v6.2c0 3.2-2.4 5.6-5.5 5.6a5.4 5.4 0 0 1-5.4-5.4c0-3.1 2.4-5.4 5.5-5.4.3 0 .6 0 .9.1v2.9a2.6 2.6 0 0 0-.9-.2 2.6 2.6 0 1 0 2.6 2.6V3.5h2.8Z"
            fill="currentColor"
          />
        </Glyph>
      )
    case 'youtube':
      return (
        <Glyph>
          <path
            d="M21.6 8.2a2.5 2.5 0 0 0-1.8-1.8C18.2 6 12 6 12 6s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 8.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 3.8 2.5 2.5 0 0 0 1.8 1.8C5.8 18 12 18 12 18s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-3.8ZM10 15V9l5.2 3L10 15Z"
            fill="currentColor"
          />
        </Glyph>
      )
    default:
      return (
        <Glyph>
          <circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </Glyph>
      )
  }
}

export function WhatsAppGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="wa-glyph"
    >
      <path
        d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.6c.4-.1.9.5 1.1 1 .2.6-.5 1-.4 1.5.2.9 1.7 2.3 2.6 2.5.5.1.9-.6 1.5-.4.5.2 1.1.7 1 1.1-.2.8-1.6 1.3-2.5 1.2-2-.3-4.6-2.5-4.9-4.5-.1-.9.8-2.2 1.6-2.4Z"
        fill="currentColor"
      />
    </svg>
  )
}
