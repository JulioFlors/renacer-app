import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Finca Renacer',
    short_name: 'Renacer',
    description:
      'Sistema privado de gestión genética y gallera para Finca Renacer. Registro de ejemplares, genealogía y archivo histórico.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#1b283b',
    theme_color: '#1b283b',
    lang: 'es',
    icons: [
      {
        src: '/icons/icon-192.png?v=2',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png?v=2',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-192-maskable.png?v=2',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512-maskable.png?v=2',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
