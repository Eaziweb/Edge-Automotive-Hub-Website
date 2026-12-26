import type { ElementType } from 'react'

export function SplitHeading({
  text,
  as: Tag = 'h2',
  className,
  id,
}: {
  text: string
  as?: ElementType
  className?: string
  id?: string
}) {
  const words = text.trim().split(/\s+/)
  if (words.length <= 2) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    )
  }
  const lead = words.slice(0, 2).join(' ')
  const rest = words.slice(2).join(' ')
  return (
    <Tag id={id} className={className}>
      <span className="split-lead">{lead}</span> {rest}
    </Tag>
  )
}
