'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence, motion } from 'motion/react'
import clsx from 'clsx'
import {
  IoCheckmarkCircleOutline,
  IoCheckmarkOutline,
  IoChevronDownOutline,
  IoEyeOffOutline,
  IoEyeOutline,
  IoFingerPrintOutline,
  IoLockClosedOutline,
} from 'react-icons/io5'

import {
  Backdrop,
  BirdPixelAvatar,
  Button,
  Footer,
  FormField,
  Input,
  PixelCoopWalkway,
  PortalHeader,
} from '@/components'
import {
  clearStaleDevicePasskeys,
  dismissDevicePasskeyPrompt,
  getDefaultDeviceName,
  hasAnyDevicePasskey,
  markDevicePasskeyVerified,
  passkey,
  recordDevicePasskey,
  signIn,
  syncAndShouldPromptPasskey,
} from '@/lib'
import { PLUMAGE_OPTIONS } from '@/config'
import { useToastStore } from '@/store'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Rellene este campo').email('No es un correo electrónico válido'),
  password: z.string().min(1, 'Rellene este campo').min(8, 'Ingrese al menos 8 caracteres'),
})

type LoginFormInputs = z.infer<typeof loginSchema>

const enrollmentSchema = z.object({
  deviceName: z.string().trim().max(80, 'Máximo 80 caracteres'),
})

type EnrollmentFormInputs = z.infer<typeof enrollmentSchema>

interface PasskeyEnrollmentState {
  userId: string
  targetUrl: string
}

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

const subscribeNoop = () => () => {}

const getClientSnapshot = () => true
const getServerSnapshot = () => false

function parseRetryAfterHeader(headerValue: string | null): number | null {
  if (!headerValue) return null

  const parsed = Number.parseInt(headerValue, 10)

  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export function LoginView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const addToast = useToastStore((state) => state.addToast)
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot)

  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isPasskeyLoading, setIsPasskeyLoading] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0)
  const [enrollmentState, setEnrollmentState] = useState<PasskeyEnrollmentState | null>(null)
  const [isEnrollingPasskey, setIsEnrollingPasskey] = useState(false)
  const [enrollmentError, setEnrollmentError] = useState<string | null>(null)
  const [featuresOpen, setFeaturesOpen] = useState<boolean | null>(null)

  const autoPasskeyAttemptedRef = useRef(false)
  const manualActionStartedRef = useRef(false)

  const {
    handleSubmit,
    register,
    setFocus,
    setValue,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const {
    handleSubmit: handleEnrollmentSubmit,
    register: registerEnrollment,
    reset: resetEnrollment,
    formState: { errors: enrollmentErrors },
  } = useForm<EnrollmentFormInputs>({
    resolver: zodResolver(enrollmentSchema),
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
    defaultValues: {
      deviceName: '',
    },
  })

  const webAuthnSupported =
    isClient && window.isSecureContext && typeof window.PublicKeyCredential !== 'undefined'

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)')

    const handleBreakpointChange = (e: MediaQueryListEvent) => {
      // Al pasar a móvil siempre se colapsa; al pasar a desktop vuelve a expandirse
      setFeaturesOpen(e.matches)
    }

    mediaQuery.addEventListener('change', handleBreakpointChange)

    return () => mediaQuery.removeEventListener('change', handleBreakpointChange)
  }, [])

  useEffect(() => {
    if (retryAfterSeconds <= 0) return

    const timer = window.setInterval(() => {
      setRetryAfterSeconds((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [retryAfterSeconds])

  useEffect(() => {
    if (!webAuthnSupported || enrollmentState || autoPasskeyAttemptedRef.current) return
    if (!hasAnyDevicePasskey()) return

    let cancelled = false

    const timer = window.setTimeout(async () => {
      const hasPlatformAuth =
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(
          () => false,
        )

      if (cancelled || manualActionStartedRef.current || !hasPlatformAuth) return

      autoPasskeyAttemptedRef.current = true

      try {
        const result = await signIn.passkey()

        if (cancelled || manualActionStartedRef.current) return

        if (result.error) {
          const errorCode = 'code' in result.error ? result.error.code.toUpperCase() : ''

          if (errorCode === 'PASSKEY_NOT_FOUND') {
            clearStaleDevicePasskeys()
          }

          return
        }

        if (result.data) {
          if (result.data.user?.id) {
            markDevicePasskeyVerified(result.data.user.id)
          }

          const safeTarget = callbackUrl.startsWith('/') ? callbackUrl : '/'

          setIsRedirecting(true)
          router.push(safeTarget)
          router.refresh()
        }
      } catch {
        // Silencioso: si el navegador bloquea la apertura automática o el usuario cancela,
        // el formulario de acceso permanece intacto.
      }
    }, 150)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [callbackUrl, enrollmentState, router, webAuthnSupported])

  const navigateTo = (target: string) => {
    setIsRedirecting(true)
    router.push(target)
    router.refresh()
  }

  const handleToggleFeatures = () => {
    const currentlyOpen =
      featuresOpen ??
      (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)

    setFeaturesOpen(!currentlyOpen)
  }

  const onSubmit = async (data: LoginFormInputs) => {
    if (retryAfterSeconds > 0) return

    setErrorMsg(null)
    setIsLoading(true)

    let retryAfterFromHeader: number | null = null

    try {
      const result = await signIn.email({
        email: data.email.toLowerCase(),
        password: data.password,
        fetchOptions: {
          onError: (ctx) => {
            if (ctx.response.status === 429) {
              retryAfterFromHeader =
                parseRetryAfterHeader(ctx.response.headers.get('X-Retry-After')) ?? 10
            }
          },
        },
      })

      if (result.error) {
        if (result.error.status === 429 || retryAfterFromHeader !== null) {
          const waitSeconds = retryAfterFromHeader ?? 10

          setRetryAfterSeconds(waitSeconds)
          setErrorMsg(
            'Demasiados intentos de inicio de sesión. Espera unos segundos antes de volver a intentarlo.',
          )
        } else {
          setErrorMsg('No podemos identificar esta combinación de correo electrónico y contraseña.')
          setValue('password', '')
          setFocus('password')
        }

        setIsLoading(false)

        return
      }

      const safeTarget = callbackUrl.startsWith('/') ? callbackUrl : '/'
      const userId = result.data?.user?.id

      if (webAuthnSupported && userId) {
        const hasPlatformAuthenticator =
          await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(
            () => false,
          )

        if (hasPlatformAuthenticator) {
          const listResult = await passkey.listUserPasskeys()
          const activeIds = listResult.data ? listResult.data.map((item) => item.id) : []

          if (!listResult.error && syncAndShouldPromptPasskey(userId, activeIds)) {
            resetEnrollment({ deviceName: getDefaultDeviceName() })
            setEnrollmentError(null)
            setEnrollmentState({ userId, targetUrl: safeTarget })
            setIsLoading(false)

            return
          }
        }
      }

      navigateTo(safeTarget)
    } catch {
      setErrorMsg('No se pudo conectar con el servidor. Intenta de nuevo.')
      setIsLoading(false)
    }
  }

  const handleEnrollPasskey = async (data: EnrollmentFormInputs) => {
    if (!enrollmentState || isEnrollingPasskey) return

    setEnrollmentError(null)
    setIsEnrollingPasskey(true)

    try {
      const res = await passkey.addPasskey({
        name: data.deviceName || getDefaultDeviceName(),
        authenticatorAttachment: 'platform',
      })

      if (res.error) {
        const code = 'code' in res.error ? res.error.code.toUpperCase() : ''

        if (code === 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED') {
          addToast('Este dispositivo ya tenía una llave vinculada.', 'info')
          navigateTo(enrollmentState.targetUrl)

          return
        }

        if (code.includes('CANCEL') || code === 'ERROR_CEREMONY_ABORTED') {
          setEnrollmentError(
            'Activación cancelada en el dispositivo. Puedes intentarlo de nuevo o continuar ahora.',
          )
        } else {
          setEnrollmentError(
            'No se pudo activar la huella en este dispositivo. Puedes configurarlo más tarde desde Cuenta.',
          )
        }

        setIsEnrollingPasskey(false)

        return
      }

      if (res.data) {
        recordDevicePasskey(enrollmentState.userId, res.data.id)
      }

      addToast('Acceso biométrico activado en este dispositivo.', 'success')
      navigateTo(enrollmentState.targetUrl)
    } catch {
      setEnrollmentError(
        'No se pudo completar la activación biométrica. Puedes configurarlo más tarde desde Cuenta.',
      )
      setIsEnrollingPasskey(false)
    }
  }

  const handleSkipEnrollment = () => {
    if (!enrollmentState || isEnrollingPasskey) return

    navigateTo(enrollmentState.targetUrl)
  }

  const handleDismissEnrollment = () => {
    if (!enrollmentState || isEnrollingPasskey) return

    dismissDevicePasskeyPrompt(enrollmentState.userId)
    navigateTo(enrollmentState.targetUrl)
  }

  const handlePasskeySignIn = async () => {
    if (isLoading || isPasskeyLoading || retryAfterSeconds > 0) return

    manualActionStartedRef.current = true
    setErrorMsg(null)
    setIsPasskeyLoading(true)

    let retryAfterFromHeader: number | null = null

    try {
      const result = await signIn.passkey({
        fetchOptions: {
          onError: (ctx) => {
            if (ctx.response.status === 429) {
              retryAfterFromHeader =
                parseRetryAfterHeader(ctx.response.headers.get('X-Retry-After')) ?? 10
            }
          },
        },
      })

      if (result.error) {
        const errorCode = 'code' in result.error ? result.error.code.toUpperCase() : ''

        if (result.error.status === 429 || retryAfterFromHeader !== null) {
          const waitSeconds = retryAfterFromHeader ?? 10

          setRetryAfterSeconds(waitSeconds)
          setErrorMsg(
            'Demasiados intentos de inicio de sesión. Espera unos segundos antes de volver a intentarlo.',
          )
        } else if (errorCode.includes('CANCEL') || errorCode === 'ERROR_CEREMONY_ABORTED') {
          setErrorMsg('Acceso biométrico cancelado en el dispositivo.')
        } else {
          if (errorCode === 'PASSKEY_NOT_FOUND') {
            clearStaleDevicePasskeys()
          }

          setErrorMsg(
            'No se pudo iniciar sesión con llave biométrica. Verifica que esté registrada o usa tu contraseña.',
          )
        }

        setIsPasskeyLoading(false)

        return
      }

      if (result.data?.user?.id) {
        markDevicePasskeyVerified(result.data.user.id)
      }

      const safeTarget = callbackUrl.startsWith('/') ? callbackUrl : '/'

      navigateTo(safeTarget)
    } catch {
      setErrorMsg('No se pudo completar el acceso biométrico. Intenta de nuevo.')
      setIsPasskeyLoading(false)
    }
  }

  const isAuthenticating = isLoading || isPasskeyLoading || isEnrollingPasskey || isRedirecting
  const loadingText = isRedirecting
    ? 'Redirigiendo'
    : isEnrollingPasskey
      ? 'Activando huella'
      : isPasskeyLoading
        ? 'Esperando dispositivo'
        : 'Autenticando'

  return (
    <>
      <Backdrop visible={isAuthenticating} zIndex="z-50">
        <div className="flex flex-col items-center gap-4 p-8">
          <div className="text-primary h-12 w-12 animate-spin rounded-full border-4 border-current border-t-transparent" />
          <span className="text-primary animate-pulse text-lg font-medium tracking-wide">
            {loadingText}
          </span>
        </div>
      </Backdrop>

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
                  Organiza tus ejemplares, linajes e historial desde un solo cuaderno digital
                  diseñado para Finca Renacer.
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
                      'h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                      featuresOpen === null
                        ? 'lg:rotate-180'
                        : featuresOpen
                          ? 'rotate-180'
                          : 'rotate-0',
                    )}
                  />
                </button>

                <div
                  className={clsx(
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                    featuresOpen === null
                      ? 'grid-rows-[0fr] opacity-0 lg:grid-rows-[1fr] lg:opacity-100'
                      : featuresOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0',
                  )}
                  id="login-features-list"
                >
                  <div className="overflow-hidden">
                    <ul
                      className={clsx(
                        'mt-4 space-y-3.5 transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                        featuresOpen === null
                          ? '-translate-y-1 lg:translate-y-0'
                          : featuresOpen
                            ? 'translate-y-0'
                            : '-translate-y-1',
                      )}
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
              </div>
            </div>

            {/* Escena serena de los 7 arquetipos de plumaje (solo desktop) */}
            <div className="relative z-10 mx-auto mt-10 hidden w-full max-w-[560px] px-6 sm:px-10 lg:block lg:px-14 xl:px-16">
              <div className="bg-hero-panel-subtle/60 mx-auto w-full max-w-[440px] rounded-2xl border border-white/10 p-4">
                <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3">
                  {PLUMAGE_OPTIONS.map((item, index) => (
                    <div
                      key={item.value}
                      className="flex w-[92px] flex-col items-center gap-1.5 text-center"
                    >
                      <BirdPixelAvatar
                        plumage={item.value}
                        sex={index % 2 === 0 ? 'MALE' : 'FEMALE'}
                        size="sm"
                      />
                      <span className="text-[11px] leading-tight font-medium text-slate-300">
                        {item.shortLabel}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-white/10 pt-2.5 text-center text-xs leading-relaxed text-slate-300">
                  {PLUMAGE_OPTIONS.length} arquetipos de plumaje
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
              {enrollmentState ? (
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <IoCheckmarkCircleOutline aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Credenciales verificadas</span>
                  </div>

                  <h2 className="text-primary mt-4 text-2xl font-bold tracking-tight sm:text-[28px]">
                    Activa el acceso con huella
                  </h2>
                  <p className="text-secondary mt-2 text-sm leading-relaxed">
                    Usa la biometría de este dispositivo para iniciar sesión en Finca Renacer sin
                    escribir tu contraseña la próxima vez.
                  </p>

                  <form
                    noValidate
                    className="mt-7 flex flex-col"
                    onSubmit={handleEnrollmentSubmit(handleEnrollPasskey)}
                  >
                    <FormField
                      error={enrollmentErrors.deviceName?.message}
                      htmlFor="enroll-device-name"
                      label="Nombre del dispositivo"
                    >
                      <Input
                        disabled={isEnrollingPasskey}
                        error={Boolean(enrollmentErrors.deviceName)}
                        id="enroll-device-name"
                        maxLength={80}
                        placeholder="Ej. Laptop Windows, Celular Android"
                        type="text"
                        {...registerEnrollment('deviceName')}
                      />
                    </FormField>

                    <AnimatePresence initial={false}>
                      {enrollmentError && (
                        <motion.div
                          key="enrollment-error"
                          animate={{ height: 'auto', marginTop: 20, opacity: 1, y: 0 }}
                          className="overflow-hidden"
                          exit={{ height: 0, marginTop: 0, opacity: 0, y: -6 }}
                          initial={{ height: 0, marginTop: 0, opacity: 0, y: -6 }}
                          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                        >
                          <p
                            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400"
                            role="alert"
                          >
                            {enrollmentError}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-6 flex flex-col gap-3">
                      <Button
                        className="w-full gap-2"
                        isLoading={isEnrollingPasskey}
                        type="submit"
                        variant="primary"
                      >
                        <IoFingerPrintOutline aria-hidden="true" className="h-4 w-4" />
                        <span>
                          {isEnrollingPasskey
                            ? 'Esperando dispositivo...'
                            : 'Activar acceso con huella'}
                        </span>
                      </Button>

                      <Button
                        className="w-full"
                        disabled={isEnrollingPasskey}
                        type="button"
                        variant="ghost"
                        onClick={handleSkipEnrollment}
                      >
                        Ahora no, continuar
                      </Button>
                    </div>

                    <button
                      className="focus-ring text-secondary hover:text-primary mx-auto mt-1 cursor-pointer rounded px-2 py-1 text-xs font-medium transition-[color] duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={isEnrollingPasskey}
                      type="button"
                      onClick={handleDismissEnrollment}
                    >
                      No volver a preguntar en este dispositivo
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  <h2 className="text-primary text-2xl font-bold tracking-tight sm:text-[28px]">
                    Iniciar sesión
                  </h2>

                  <form
                    noValidate
                    className="mt-7 flex flex-col"
                    onSubmit={(e) => {
                      manualActionStartedRef.current = true
                      void handleSubmit(onSubmit)(e)
                    }}
                  >
                    <div className="flex flex-col gap-5">
                      <FormField
                        error={errors.email?.message}
                        htmlFor="login-email"
                        label="Correo electrónico"
                      >
                        <Input
                          required
                          aria-describedby={errors.email ? 'login-email-error' : undefined}
                          autoComplete="username webauthn"
                          disabled={isLoading || retryAfterSeconds > 0}
                          error={Boolean(errors.email)}
                          id="login-email"
                          placeholder="correo@ejemplo.com"
                          type="email"
                          {...register('email')}
                        />
                      </FormField>

                      <FormField
                        error={errors.password?.message}
                        htmlFor="login-password"
                        label="Contraseña"
                      >
                        <div className="relative">
                          <Input
                            required
                            aria-describedby={errors.password ? 'login-password-error' : undefined}
                            autoComplete="current-password"
                            className="pr-10"
                            disabled={isLoading || retryAfterSeconds > 0}
                            error={Boolean(errors.password)}
                            id="login-password"
                            placeholder="••••••••"
                            type={showPassword ? 'text' : 'password'}
                            {...register('password')}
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
                    </div>

                    <AnimatePresence initial={false}>
                      {errorMsg && (
                        <motion.div
                          key="login-error"
                          animate={{ height: 'auto', marginTop: 20, opacity: 1, y: 0 }}
                          className="overflow-hidden"
                          exit={{ height: 0, marginTop: 0, opacity: 0, y: -6 }}
                          initial={{ height: 0, marginTop: 0, opacity: 0, y: -6 }}
                          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                        >
                          <p
                            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400"
                            role="alert"
                          >
                            {errorMsg}
                            {retryAfterSeconds > 0 && ` Reintenta en ${retryAfterSeconds}s.`}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-6 flex flex-col gap-5">
                      <Button
                        className="w-full gap-2"
                        disabled={isPasskeyLoading || retryAfterSeconds > 0}
                        isLoading={isLoading}
                        type="submit"
                        variant="primary"
                      >
                        <IoLockClosedOutline className="h-4 w-4" />
                        <span>
                          {retryAfterSeconds > 0
                            ? `Reintenta en ${retryAfterSeconds}s`
                            : isLoading
                              ? 'Verificando...'
                              : 'Entrar'}
                        </span>
                      </Button>

                      {webAuthnSupported && (
                        <>
                          <div className="flex items-center gap-3">
                            <span className="bg-input-outline h-px flex-1" />
                            <span className="text-secondary text-xs">o</span>
                            <span className="bg-input-outline h-px flex-1" />
                          </div>

                          <Button
                            className="w-full gap-2"
                            disabled={isLoading || retryAfterSeconds > 0}
                            isLoading={isPasskeyLoading}
                            type="button"
                            variant="ghost"
                            onClick={handlePasskeySignIn}
                          >
                            <IoFingerPrintOutline className="h-4 w-4" />
                            <span>
                              {isPasskeyLoading
                                ? 'Esperando dispositivo...'
                                : 'Entrar con huella / Passkey'}
                            </span>
                          </Button>
                        </>
                      )}
                    </div>
                  </form>
                </>
              )}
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
    </>
  )
}
