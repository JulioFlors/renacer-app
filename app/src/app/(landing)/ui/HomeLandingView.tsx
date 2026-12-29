'use client'

import type { BirdDashboardCounts, BirdParentBrief } from '@/interfaces'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  IoAddOutline,
  IoArchiveOutline,
  IoArrowForwardOutline,
  IoGitNetworkOutline,
  IoSearchOutline,
} from 'react-icons/io5'

import {
  BirdFormModal,
  BirdPixelAvatar,
  Footer,
  PixelCoopWalkway,
  PortalHeader,
  type PixelCoopBird,
} from '@/components'
import { PLUMAGE_SHORT_LABELS } from '@/config'
import { getPrimaryCode } from '@/lib'

interface HomeLandingViewProps {
  userName: string
  counts: BirdDashboardCounts
  showcaseBirds: BirdParentBrief[]
}

interface ActionCardItem {
  key: string
  title: string
  tag: string
  description: string
  icon: React.ReactNode
  href?: string
  highlighted?: boolean
  onClick?: () => void
}

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim()

  if (!trimmed) return 'Armando'

  return trimmed.split(/\s+/)[0] ?? trimmed
}

export function HomeLandingView({ userName, counts, showcaseBirds }: HomeLandingViewProps) {
  const router = useRouter()
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)

  const firstName = getFirstName(userName)

  const coopBirds = useMemo<PixelCoopBird[]>(() => {
    return showcaseBirds.map((bird) => {
      const code = getPrimaryCode(bird)
      const label = bird.name?.trim()
        ? `${bird.name.trim()} (${PLUMAGE_SHORT_LABELS[bird.plumage]})`
        : `${code.label} ${code.value} · ${PLUMAGE_SHORT_LABELS[bird.plumage]}`

      return {
        id: bird.id,
        sex: bird.sex,
        plumage: bird.plumage,
        label,
      }
    })
  }, [showcaseBirds])

  const summaryMessage =
    counts.activeCount > 0
      ? `Tienes ${counts.activeCount} ${counts.activeCount === 1 ? 'ejemplar activo registrado' : 'ejemplares activos registrados'} en tu gallera.`
      : 'Tu gallera está lista. Registra tu primer ejemplar para comenzar.'

  const summaryMetrics = [
    { label: 'Activos', value: counts.activeCount, href: '/ejemplares' },
    { label: 'Machos', value: counts.activeMales, href: '/ejemplares' },
    { label: 'Hembras', value: counts.activeFemales, href: '/ejemplares' },
    { label: 'Desincorporados', value: counts.decommissionedCount, href: '/desincorporados' },
  ] as const

  const actions: ActionCardItem[] = [
    {
      key: 'register',
      title: 'Registrar ejemplar',
      tag: 'Alta rápida',
      description: 'Crea una ficha nueva con candado, placa o marcaje y sus padres.',
      icon: <IoAddOutline className="h-5 w-5" />,
      highlighted: true,
      onClick: () => setIsNewModalOpen(true),
    },
    {
      key: 'directory',
      title: 'Directorio y búsqueda',
      tag: 'Ejemplares activos',
      description: 'Busca por candado, placa, marcaje o padres y edita fichas.',
      icon: <IoSearchOutline className="h-5 w-5" />,
      href: '/ejemplares',
    },
    {
      key: 'genealogy',
      title: 'Árbol genealógico',
      tag: 'Linajes y parentesco',
      description: 'Consulta padres, abuelos, hermanos y descendencia.',
      icon: <IoGitNetworkOutline className="h-5 w-5" />,
      href: '/genealogia',
    },
    {
      key: 'decommissioned',
      title: 'Desincorporados',
      tag: 'Archivo histórico',
      description: 'Revisa bajas, motivos y observaciones conservando la genética.',
      icon: <IoArchiveOutline className="h-5 w-5" />,
      href: '/desincorporados',
    },
  ]

  return (
    <div className="bg-canvas relative min-h-dvh">
      <PortalHeader variant="home" />

      <main className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        {/* Columna izquierda: bienvenida + resumen vivo */}
        <section
          aria-label="Resumen de Finca Renacer"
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
              <p className="text-xs font-semibold tracking-wider text-blue-300 uppercase">
                Finca Renacer · Resumen
              </p>
              <h1 className="mt-1.5 text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl lg:text-[34px]">
                Hola, {firstName}.
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {summaryMessage}
              </p>

              {/* Resumen 2×2 visible en móvil y desktop */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                {summaryMetrics.map((metric) => (
                  <Link
                    key={metric.label}
                    className="focus-ring bg-hero-panel-subtle/80 hover:bg-hero-panel-subtle rounded-2xl border border-white/10 p-4 transition-[background-color,border-color] duration-200 hover:border-white/25"
                    href={metric.href}
                  >
                    <p className="text-xs font-medium text-slate-300">{metric.label}</p>
                    <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                      {metric.value}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Últimos ejemplares registrados (solo desktop) */}
          <div className="relative z-10 mx-auto mt-8 hidden w-full max-w-[560px] px-6 sm:px-10 lg:block lg:px-14 xl:px-16">
            <div className="mx-auto w-full max-w-[440px]">
              {showcaseBirds.length > 0 ? (
                <div className="bg-hero-panel-subtle/60 rounded-2xl border border-white/10 p-4">
                  <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                    Últimos ejemplares registrados
                  </p>
                  <ul className="mt-3 space-y-2">
                    {showcaseBirds.map((bird) => {
                      const code = getPrimaryCode(bird)
                      const secondaryText = bird.name?.trim()
                        ? `${bird.name.trim()} · ${PLUMAGE_SHORT_LABELS[bird.plumage]}`
                        : PLUMAGE_SHORT_LABELS[bird.plumage]

                      return (
                        <li key={bird.id}>
                          <Link
                            className="focus-ring flex items-center gap-3 rounded-xl px-2 py-1.5 transition-[background-color] duration-200 hover:bg-white/10"
                            href={`/ejemplares/${bird.id}`}
                          >
                            <BirdPixelAvatar plumage={bird.plumage} sex={bird.sex} size="xs" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-white">
                                {code.label} {code.value}
                              </p>
                              <p className="truncate text-xs text-slate-300">{secondaryText}</p>
                            </div>
                            <IoArrowForwardOutline
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0 text-slate-400"
                            />
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ) : (
                <div className="bg-hero-panel-subtle/60 rounded-2xl border border-white/10 p-4">
                  <p className="text-xs leading-relaxed text-slate-300">
                    Usa <span className="font-semibold text-white">Registrar ejemplar</span> para
                    dar de alta tu primera ave e iniciar tu genealogía.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Pista de gallos en la división horizontal (móvil) */}
          <div className="relative z-10 mt-3 w-full lg:hidden">
            <PixelCoopWalkway birds={coopBirds} variant="seam" />
          </div>
        </section>

        {/* Columna derecha: accesos directos + pista desktop + único footer */}
        <section
          aria-label="Accesos directos"
          className="bg-canvas flex flex-col justify-between px-6 pt-8 pb-6 sm:px-10 lg:px-14 lg:pt-24 lg:pb-6 xl:px-20"
        >
          <div className="mx-auto w-full max-w-[460px] pb-6">
            <h2 className="text-primary text-2xl font-bold tracking-tight sm:text-[28px]">
              ¿Qué deseas hacer hoy?
            </h2>
            <p className="text-secondary mt-2 text-sm leading-relaxed">
              Elige un acceso directo para registrar, consultar o revisar la genética de tus
              ejemplares.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              {actions.map((item) => {
                const cardClasses =
                  'focus-ring group border-input-outline hover:border-action/50 hover:bg-hover-overlay/50 bg-surface/50 flex w-full cursor-pointer items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-[color,background-color,border-color] duration-200 sm:px-5'

                const inner = (
                  <>
                    <span
                      className={
                        item.highlighted
                          ? 'bg-hero-panel flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200 group-hover:scale-105'
                          : 'bg-hero-panel/90 dark:bg-hero-panel-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200 group-hover:scale-105'
                      }
                    >
                      {item.icon}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-primary text-[15px] leading-snug font-bold">
                        {item.title}
                      </p>
                      <p className="text-action mt-0.5 text-xs font-semibold">{item.tag}</p>
                      <p className="text-secondary mt-1 text-xs leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <IoArrowForwardOutline
                      aria-hidden="true"
                      className="text-secondary group-hover:text-primary h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </>
                )

                if (item.href) {
                  return (
                    <Link key={item.key} className={cardClasses} href={item.href}>
                      {inner}
                    </Link>
                  )
                }

                return (
                  <button
                    key={item.key}
                    className={cardClasses}
                    type="button"
                    onClick={item.onClick}
                  >
                    {inner}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-auto w-full">
            <div className="hidden w-full pt-4 lg:block">
              <PixelCoopWalkway birds={coopBirds} variant="canvas" />
            </div>

            <Footer className="mt-2 bg-transparent px-0 py-2" subtitle={`Sesión de ${userName}`} />
          </div>
        </section>
      </main>

      <BirdFormModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSuccess={(created) => {
          router.push(`/ejemplares/${created.id}`)
          router.refresh()
        }}
      />
    </div>
  )
}
