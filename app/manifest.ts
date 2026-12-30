import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Edge Automotive Hub',
    short_name: 'Edge Auto',
    description:
      'Book a service, request a quote or get 24/7 roadside help from Edge Automotive Hub.',
    start_url: '/start',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#ffffff',
    theme_color: '#000000',
    categories: ['automotive', 'business', 'utilities'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Book a service', short_name: 'Book', url: '/book', description: 'Reserve a workshop slot' },
      { name: 'Roadside help', short_name: 'Roadside', url: '/emergency', description: 'Request 24/7 emergency assistance' },
      { name: 'Request a quote', short_name: 'Quote', url: '/quote', description: 'Send photos and get an estimate' },
    ],
  }
}
