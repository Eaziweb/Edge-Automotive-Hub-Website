export function EdgeGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
    >
      <path
        d="M5.4 3.5h14l-.8 3.1H9.8l-.6 2.3h7.9l-.8 3H8.5l-.6 2.3h9.8l-.8 3.1H6.9l.6-2.3H5.4l.9-3.3H5.4l.9-3.3H5.4l.4-1.9H5.4l.8-3.1Z"
        fill="currentColor"
        opacity=".16"
      />
      <path
        d="M6 3.5h13.4l-.8 3.1h-9.2l-.6 2.3h8l-.8 3h-8l-.6 2.3h9.6l-.8 3.1H7.4l.8-3.1H5.8l.9-3.3H5.3l.9-3.3H4.9l.5-1.9H4.6L6 3.5Z"
        fill="currentColor"
      />
      <path d="M9.2 20.3h8.1l-.3 1.5H8.9l.3-1.5Z" fill="currentColor" opacity=".55" />
    </svg>
  )
}
