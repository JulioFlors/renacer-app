'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import clsx from 'clsx'
import {
  IoCheckmarkOutline,
  IoChevronDownOutline,
  IoEyeOffOutline,
  IoEyeOutline,
  IoLockClosedOutline,
} from 'react-icons/io5'

import {
  BirdPixelAvatar,
  Button,
  Footer,
  FormField,
  Input,
  PixelCoopWalkway,
  PortalHeader,
} from '@/components'
import { signIn } from '@/lib'

interface FeatureHighlight {
  key: string
  title: string
  description: string
}

const FEATURE_HIGHLIGHTS: readonly FeatureHighlight[] = [
  {
    key: 'registry',
    title: 'Registro rápido de ejemplares',
    description: 'Guarda candado, placa, marcaje, plumaje y observaciones de cada ave.',
  },
  {
    key: 'genealogy',
    title: 'Árbol genealógico conectado',
    description: 'Consulta padres, abuelos, hermanos y crías en segundos.',
  },
  {
    key: 'archive',
    title: 'Archivo histórico protegido',
    description: 'Registra bajas y motivos conservando intacta la línea genética.',
  },
]

export function LoginView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [featuresOpen, setFeaturesOpen] = useState<boolean | null>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)')

    const handleBreakpointChange = (e: MediaQueryListEvent) => {
      // Al pasar a móvil siempre se colapsa; al pasar a desktop vuelve a expandirse
      setFeaturesOpen(e.matches)
    }

    mediaQuery.addEventListener('change', handleBreakpointChange)

    return () => mediaQuery.removeEventListener('change', handleBreakpointChange)
  }, [])

  const handleToggleFeatures = () => {
    const currentlyOpen =
      featuresOpen ??
      (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)

    setFeaturesOpen(!currentlyOpen)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!email.trim() || !password) {
      setErrorMsg('Ingresa tu correo electrónico y contraseña.')

      return
    }

    setIsLoading(true)

    try {
      const result = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      })

      if (result.error) {
        setErrorMsg('Correo o contraseña incorrectos. Verifica tus credenciales.')
        setIsLoading(false)

        return
      }

      const safeTarget = callbackUrl.startsWith('/') ? callbackUrl : '/'

      router.push(safeTarget)
      router.refresh()
    } catch {
      setErrorMsg('No se pudo conectar con el servidor. Intenta de nuevo.')
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-canvas relative min-h-dvh">
      <PortalHeader variant="auth" />

      <main className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        {/* Columna izquierda: promoción de virtudes de la app */}
        <section
          aria-label="Acerca de Finca Renacer"
          className="bg-hero-panel relative flex flex-col justify-between overflow-hidden pt-20 pb-0 text-white lg:pt-24 lg:pb-12"
        >
          {/* Resplandor sutil inferior */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/2 h-72 w-[140%] -translate-x-1/2 rounded-full opacity-25"
            style={{
              background:
                'radial-gradient(ellipse at center, var(--color-action) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[560px] px-6 pb-4 sm:px-10 lg:px-14 lg:pb-0 xl:px-16">
            <div className="mx-auto w-full max-w-[440px]">
              <h1 className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-[1.15]">
                Tu gallera y genética, sin complicaciones.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                Organiza tus ejemplares, linajes e historial desde un solo cuaderno digital diseñado
                para Finca Renacer.
              </p>

              {/* Toggle colapsable estilo GitHub: cerrado en móvil, abierto en desktop */}
              <button
                aria-controls="login-features-list"
                aria-expanded={featuresOpen ?? undefined}
                className="focus-ring mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded text-sm font-medium text-blue-300 transition-[color,opacity] duration-200 hover:text-white"
                type="button"
                onClick={handleToggleFeatures}
              >
                <span>¿Qué puedes hacer aquí?</span>
                <IoChevronDownOutline
                  aria-hidden="true"
                  className={clsx(
                    'h-4 w-4 transition-transform duration-200',
                    featuresOpen === null
                      ? 'lg:rotate-180'
                      : featuresOpen
                        ? 'rotate-180'
                        : 'rotate-0',
                  )}
                />
              </button>

              <ul
                className={clsx(
                  'mt-4 space-y-3.5',
                  featuresOpen === null ? 'hidden lg:block' : featuresOpen ? 'block' : 'hidden',
                )}
                id="login-features-list"
              >
                {FEATURE_HIGHLIGHTS.map((item) => (
                  <li key={item.key} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-blue-300"
                    >
                      <IoCheckmarkOutline className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Escena serena de plumajes (solo desktop) */}
          <div className="relative z-10 mx-auto mt-10 hidden w-full max-w-[560px] px-6 sm:px-10 lg:block lg:px-14 xl:px-16">
            <div className="bg-hero-panel-subtle/60 mx-auto flex w-full max-w-[440px] items-center gap-4 rounded-2xl border border-white/10 p-4">
              <div className="flex shrink-0 items-center gap-2">
                <BirdPixelAvatar plumage="COLORADO" sex="MALE" size="sm" />
                <BirdPixelAvatar plumage="GIRO" sex="FEMALE" size="sm" />
                <BirdPixelAvatar plumage="JABAO" sex="MALE" size="sm" />
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                5 arquetipos de plumaje · Registro privado de Finca Renacer
              </p>
            </div>
          </div>

          {/* Pista de gallos en la división horizontal (móvil) */}
          <div className="relative z-10 mt-2 w-full lg:hidden">
            <PixelCoopWalkway variant="seam" />
          </div>
        </section>

        {/* Columna derecha: formulario limpio + pista desktop + único footer */}
        <section
          aria-label="Acceso de usuario"
          className="bg-canvas flex flex-col justify-between px-6 pt-8 pb-6 sm:px-10 lg:px-14 lg:pt-24 lg:pb-6 xl:px-20"
        >
          <div className="mx-auto w-full max-w-[440px] pb-6">
            <h2 className="text-primary text-2xl font-bold tracking-tight sm:text-[28px]">
              Iniciar sesión
            </h2>
            <p className="text-secondary mt-2 text-sm leading-relaxed">
              Ingresa tus credenciales autorizadas para entrar a tu cuaderno de cría.
            </p>

            <form className="mt-7 flex flex-col gap-5" onSubmit={handleSubmit}>
              <FormField htmlFor="login-email" label="Correo electrónico">
                <Input
                  required
                  autoComplete="email"
                  id="login-email"
                  placeholder="correo@ejemplo.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FormField>

              <FormField htmlFor="login-password" label="Contraseña">
                <div className="relative">
                  <Input
                    required
                    autoComplete="current-password"
                    className="pr-10"
                    id="login-password"
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="focus-field-inset text-secondary hover:text-primary absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 transition-[color] duration-200"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <IoEyeOffOutline className="h-4 w-4" />
                    ) : (
                      <IoEyeOutline className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormField>

              {errorMsg && (
                <p
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400"
                  role="alert"
                >
                  {errorMsg}
                </p>
              )}

              <Button
                className="mt-1 w-full gap-2"
                isLoading={isLoading}
                type="submit"
                variant="primary"
              >
                <IoLockClosedOutline className="h-4 w-4" />
                <span>{isLoading ? 'Verificando...' : 'Entrar'}</span>
              </Button>
            </form>
          </div>

          <div className="mt-auto w-full">
            <div className="hidden w-full pt-4 lg:block">
              <PixelCoopWalkway variant="canvas" />
            </div>

            <Footer
              className="mt-2 bg-transparent px-0 py-2"
              subtitle="Acceso privado · Registro público deshabilitado"
            />
          </div>
        </section>
      </main>
    </div>
  )
}
