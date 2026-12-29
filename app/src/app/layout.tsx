import type { Metadata, Viewport } from 'next'

import './globals.css'
import { Providers, ToastContainer } from '@/components'
import { textFont } from '@/config'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1b283b' },
  ],
}

function resolveMetadataBase(): URL {
  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    'http://localhost:3000',
  ]

  for (const candidate of candidates) {
    const trimmed = candidate?.trim()

    if (!trimmed) {
      continue
    }

    try {
      return new URL(trimmed)
    } catch {
      continue
    }
  }

  return new URL('http://localhost:3000')
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  applicationName: 'Finca Renacer',
  appleWebApp: {
    capable: true,
    title: 'Renacer',
    statusBarStyle: 'default',
  },
  title: {
    template: 'Renacer | %s',
    default: 'Renacer',
  },
  description:
    'Sistema privado de gestión genética y gallera para Finca Renacer. Registro de ejemplares, genealogía y archivo histórico.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning lang="es">
      <body className={`${textFont.className} antialiased`}>
        <Providers>
          {children}
          <ToastContainer />
        </Providers>
      </body>
    </html>
  )
}
