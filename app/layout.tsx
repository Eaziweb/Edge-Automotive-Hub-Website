import { SessionKeepAlive } from '@/components/admin/SessionKeepAlive'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fraunces, Source_Sans_3 } from 'next/font/google'
import './globals.css'
import './site.css'
import './admin.css'
import { siteUrl } from '@/lib/site-url'
import { getLang } from '@/lib/i18n-server'

const headingFont = Fraunces({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  variable: '--font-heading',
  display: 'swap',
})

const bodyFont = Source_Sans_3({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600'],
  variable: '--font-body',
  display: 'swap',
})

const defaultTitle = 'Edge Automotive Hub — Car Service, Repair & 24/7 Roadside Help'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: defaultTitle,
    template: '%s · Edge Automotive Hub',
  },
  description:
    'Independent automotive workshop for diagnostics, engine repairs, brakes, tyres, servicing and 24/7 emergency roadside assistance.',
  applicationName: 'Edge Automotive Hub',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'Edge Auto',
    statusBarStyle: 'default',
  },
  openGraph: {
    type: 'website',
    siteName: 'Edge Automotive Hub',
    title: defaultTitle,
    description:
      'Diagnostics, servicing, repairs and 24/7 roadside help from one accountable crew. Book online or request a fixed quote.',
    images: [{ url: '/images/og.jpg', width: 1200, height: 630, alt: 'Edge Automotive Hub workshop' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description:
      'Diagnostics, servicing, repairs and 24/7 roadside help from one accountable crew.',
    images: ['/images/og.jpg'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
  colorScheme: 'light',
}

const installCaptureScript = `window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__edgeInstallPrompt=e;window.dispatchEvent(new Event('edge:installready'))});`

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const lang = await getLang()
  return (
    <html lang={lang} className={`${headingFont.variable} ${bodyFont.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: installCaptureScript }} />
      </head>
      <body>
        {children}
        <SessionKeepAlive />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
