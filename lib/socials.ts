import type { SiteSettings } from './types'

export interface SocialLink {
  label: string
  href: string
}

export function socialLinks(socials: SiteSettings['socials']): SocialLink[] {
  const entries: { label: string; href: string }[] = [
    { label: 'Instagram', href: socials.instagram },
    { label: 'Facebook', href: socials.facebook },
    { label: 'TikTok', href: socials.tiktok },
    { label: 'X', href: socials.x },
    { label: 'YouTube', href: socials.youtube },
  ]
  return entries.filter((entry) => Boolean(entry.href && entry.href.trim()))
}
