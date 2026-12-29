import type { Metadata } from 'next'

import { Suspense } from 'react'

import { LoginView } from './ui/LoginView'

export const metadata: Metadata = {
  title: 'Iniciar sesión',
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="bg-canvas min-h-dvh" />}>
      <LoginView />
    </Suspense>
  )
}
