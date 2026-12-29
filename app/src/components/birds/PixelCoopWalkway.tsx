'use client'

import type { BirdSex, PlumageType } from '@package/database/enums'

import { useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'

import { BirdPixelSprite, type BirdSpritePose } from './BirdPixelSprite'

export interface PixelCoopBird {
  id: string
  sex: BirdSex
  plumage: PlumageType
  label?: string
}

interface PixelCoopWalkwayProps {
  birds?: PixelCoopBird[]
  className?: string
  variant?: 'canvas' | 'seam'
}

type BirdBehavior = 'walk' | 'idle' | 'peck' | 'hop'

interface BirdActorState {
  id: string
  x: number
  dir: 1 | -1
  behavior: BirdBehavior
  behaviorRemaining: number
  stepElapsed: number
  walkToggle: boolean
  peckToggle: boolean
  hopElapsed: number
  speed: number
  pose: BirdSpritePose
  previousBehavior: Exclude<BirdBehavior, 'hop'>
}

const DEFAULT_COOP_BIRDS: PixelCoopBird[] = [
  {
    id: 'default-zambo-colorado',
    sex: 'MALE',
    plumage: 'ZAMBO_COLORADO',
    label: 'Gallo Zambo Colorado',
  },
  { id: 'default-jiro', sex: 'FEMALE', plumage: 'JIRO', label: 'Gallina Jiro' },
  { id: 'default-maranon', sex: 'MALE', plumage: 'MARANON', label: 'Gallo Marañón' },
  {
    id: 'default-jabao-cenizo',
    sex: 'FEMALE',
    plumage: 'JABAO_CENIZO',
    label: 'Gallina Jabao Cenizo',
  },
]

const SPRITE_SIZE = 44
const TRACK_PADDING = 8
const HOP_DURATION_MS = 450
const WALK_FRAME_MS = 190
const PECK_FRAME_MS = 260
const DEFAULT_WIDTH = 420

const GROUND_TUFTS = [
  { left: '8%', height: 'h-1.5', tone: 'bg-emerald-600/35 dark:bg-emerald-400/30' },
  { left: '22%', height: 'h-1', tone: 'bg-amber-600/35 dark:bg-amber-400/30' },
  { left: '37%', height: 'h-1.5', tone: 'bg-emerald-600/30 dark:bg-emerald-400/25' },
  { left: '54%', height: 'h-1', tone: 'bg-emerald-600/35 dark:bg-emerald-400/30' },
  { left: '68%', height: 'h-1.5', tone: 'bg-amber-600/30 dark:bg-amber-400/25' },
  { left: '83%', height: 'h-1', tone: 'bg-emerald-600/35 dark:bg-emerald-400/30' },
  { left: '93%', height: 'h-1.5', tone: 'bg-emerald-600/25 dark:bg-emerald-400/25' },
] as const

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function getInitialLabel(bird: PixelCoopBird): string {
  if (bird.label) return bird.label

  return bird.sex === 'MALE' ? 'Gallo' : 'Gallina'
}

function createInitialActors(birds: PixelCoopBird[], trackWidth: number): BirdActorState[] {
  const usableWidth = Math.max(0, trackWidth - SPRITE_SIZE - TRACK_PADDING * 2)
  const count = birds.length

  return birds.map((bird, index) => {
    const ratio = count <= 1 ? 0.5 : (index + 0.35) / (count + 0.1)
    const x = TRACK_PADDING + Math.min(1, Math.max(0, ratio)) * usableWidth
    const dir: 1 | -1 = index % 2 === 0 ? 1 : -1

    return {
      id: bird.id,
      x,
      dir,
      behavior: 'walk',
      behaviorRemaining: randomRange(2400, 5200),
      stepElapsed: index * 70,
      walkToggle: index % 2 === 0,
      peckToggle: false,
      hopElapsed: 0,
      speed: 28 + (index % 3) * 7 + randomRange(0, 4),
      pose: 'walkA',
      previousBehavior: 'walk',
    }
  })
}

function applyTransform(element: HTMLButtonElement | undefined, actor: BirdActorState) {
  if (!element) return

  let yOffset = 0

  if (actor.behavior === 'hop') {
    const progress = Math.min(1, actor.hopElapsed / HOP_DURATION_MS)

    yOffset = -Math.sin(progress * Math.PI) * 12
  }

  element.style.transform = `translate3d(${actor.x.toFixed(1)}px, ${yOffset.toFixed(1)}px, 0) scaleX(${actor.dir})`
}

/**
 * Pista pixel-art autónoma (inspirada en vscode-pets) donde las aves
 * caminan, descansan, picotean y saltan al hacer clic.
 */
export function PixelCoopWalkway({ birds, className, variant = 'canvas' }: PixelCoopWalkwayProps) {
  const isSeam = variant === 'seam'
  const activeBirds = useMemo(
    () => (birds && birds.length > 0 ? birds : DEFAULT_COOP_BIRDS),
    [birds],
  )
  const birdKey = useMemo(() => activeBirds.map((bird) => bird.id).join('|'), [activeBirds])

  const containerRef = useRef<HTMLDivElement | null>(null)
  const buttonRefs = useRef<Record<string, HTMLButtonElement | undefined>>({})
  const actorsRef = useRef<BirdActorState[]>([])
  const widthRef = useRef<number>(DEFAULT_WIDTH)
  const hopTimeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const [poses, setPoses] = useState<Record<string, BirdSpritePose>>({})
  const [hopSparkId, setHopSparkId] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const measuredWidth = container.clientWidth || DEFAULT_WIDTH

    widthRef.current = measuredWidth

    const actors = createInitialActors(activeBirds, measuredWidth)

    actorsRef.current = actors

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const initialPoses: Record<string, BirdSpritePose> = {}

    for (const actor of actors) {
      if (reducedMotion.matches) {
        actor.behavior = 'idle'
        actor.pose = 'idle'
      }
      initialPoses[actor.id] = actor.pose
      applyTransform(buttonRefs.current[actor.id], actor)
    }

    setPoses(initialPoses)

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]

      if (!entry) return

      const nextWidth = entry.contentRect.width || DEFAULT_WIDTH

      widthRef.current = nextWidth
      const maxX = Math.max(TRACK_PADDING, nextWidth - SPRITE_SIZE - TRACK_PADDING)

      for (const actor of actorsRef.current) {
        if (actor.x > maxX) {
          actor.x = maxX
        }
        if (actor.x < TRACK_PADDING) {
          actor.x = TRACK_PADDING
        }
        applyTransform(buttonRefs.current[actor.id], actor)
      }
    })

    resizeObserver.observe(container)

    if (reducedMotion.matches) {
      return () => {
        resizeObserver.disconnect()
      }
    }

    let isVisible = true
    let isTabActive = document.visibilityState === 'visible'
    let rafId: number | null = null
    let lastTimestamp = performance.now()

    const tick = (timestamp: number) => {
      const deltaMs = Math.min(48, Math.max(0, timestamp - lastTimestamp))

      lastTimestamp = timestamp

      const maxX = Math.max(TRACK_PADDING, widthRef.current - SPRITE_SIZE - TRACK_PADDING)
      let poseUpdates: Record<string, BirdSpritePose> | null = null

      for (const actor of actorsRef.current) {
        let nextPose: BirdSpritePose = actor.pose

        if (actor.behavior === 'hop') {
          actor.hopElapsed += deltaMs
          nextPose = 'hop'

          if (actor.hopElapsed >= HOP_DURATION_MS) {
            actor.behavior = actor.previousBehavior
            actor.hopElapsed = 0
            nextPose = actor.behavior === 'walk' ? 'walkA' : actor.behavior
          }
        } else if (actor.behavior === 'walk') {
          actor.x += actor.dir * actor.speed * (deltaMs / 1000)

          if (actor.x <= TRACK_PADDING) {
            actor.x = TRACK_PADDING
            actor.dir = 1
          } else if (actor.x >= maxX) {
            actor.x = maxX
            actor.dir = -1
          }

          actor.stepElapsed += deltaMs
          if (actor.stepElapsed >= WALK_FRAME_MS) {
            actor.stepElapsed = 0
            actor.walkToggle = !actor.walkToggle
          }
          nextPose = actor.walkToggle ? 'walkA' : 'walkB'

          actor.behaviorRemaining -= deltaMs
          if (actor.behaviorRemaining <= 0) {
            const shouldPeck = Math.random() < 0.6

            actor.behavior = shouldPeck ? 'peck' : 'idle'
            actor.behaviorRemaining = shouldPeck ? randomRange(900, 1600) : randomRange(1200, 2500)
            actor.stepElapsed = 0
            actor.peckToggle = true
            nextPose = shouldPeck ? 'peck' : 'idle'
          }
        } else if (actor.behavior === 'peck') {
          actor.stepElapsed += deltaMs
          if (actor.stepElapsed >= PECK_FRAME_MS) {
            actor.stepElapsed = 0
            actor.peckToggle = !actor.peckToggle
          }
          nextPose = actor.peckToggle ? 'peck' : 'idle'

          actor.behaviorRemaining -= deltaMs
          if (actor.behaviorRemaining <= 0) {
            actor.behavior = 'walk'
            actor.behaviorRemaining = randomRange(2600, 5800)
            actor.stepElapsed = 0
            if (Math.random() < 0.4) {
              actor.dir = actor.dir === 1 ? -1 : 1
            }
            nextPose = actor.walkToggle ? 'walkA' : 'walkB'
          }
        } else {
          nextPose = 'idle'
          actor.behaviorRemaining -= deltaMs
          if (actor.behaviorRemaining <= 0) {
            actor.behavior = 'walk'
            actor.behaviorRemaining = randomRange(2600, 5800)
            actor.stepElapsed = 0
            if (Math.random() < 0.5) {
              actor.dir = actor.dir === 1 ? -1 : 1
            }
            nextPose = actor.walkToggle ? 'walkA' : 'walkB'
          }
        }

        if (nextPose !== actor.pose) {
          actor.pose = nextPose
          if (!poseUpdates) poseUpdates = {}
          poseUpdates[actor.id] = nextPose
        }

        applyTransform(buttonRefs.current[actor.id], actor)
      }

      if (poseUpdates) {
        setPoses((prev) => ({ ...prev, ...poseUpdates }))
      }

      if (isVisible && isTabActive) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = null
      }
    }

    const startLoop = () => {
      if (rafId !== null || !isVisible || !isTabActive) return
      lastTimestamp = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]

        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible && isTabActive) {
          startLoop()
        } else {
          stopLoop()
        }
      },
      { threshold: 0.05 },
    )

    intersectionObserver.observe(container)

    const handleVisibilityChange = () => {
      isTabActive = document.visibilityState === 'visible'
      if (isVisible && isTabActive) {
        startLoop()
      } else {
        stopLoop()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    startLoop()

    const timeoutsMap = hopTimeoutRef.current

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      for (const timer of Object.values(timeoutsMap)) {
        clearTimeout(timer)
      }
    }
  }, [activeBirds, birdKey])

  const handleHop = (birdId: string) => {
    const actor = actorsRef.current.find((item) => item.id === birdId)

    if (!actor || actor.behavior === 'hop') return

    actor.previousBehavior = actor.behavior
    actor.behavior = 'hop'
    actor.hopElapsed = 0
    actor.pose = 'hop'
    setPoses((prev) => ({ ...prev, [birdId]: 'hop' }))
    setHopSparkId((prev) => ({ ...prev, [birdId]: true }))

    if (hopTimeoutRef.current[birdId]) {
      clearTimeout(hopTimeoutRef.current[birdId])
    }

    hopTimeoutRef.current[birdId] = setTimeout(() => {
      setHopSparkId((prev) => ({ ...prev, [birdId]: false }))
    }, HOP_DURATION_MS)
  }

  return (
    <div
      ref={containerRef}
      aria-label="Corral animado de Finca Renacer"
      className={clsx(
        'relative w-full overflow-hidden select-none',
        isSeam ? 'h-[64px]' : 'h-[74px]',
        className,
      )}
      role="region"
    >
      {/* Aves recorriendo la pista */}
      {activeBirds.map((bird) => {
        const birdLabel = getInitialLabel(bird)
        const pose = poses[bird.id] ?? 'idle'
        const showSpark = Boolean(hopSparkId[bird.id])

        return (
          <button
            key={bird.id}
            ref={(el) => {
              buttonRefs.current[bird.id] = el ?? undefined
            }}
            aria-label={`Saludar a ${birdLabel}`}
            className={clsx(
              'focus-ring-tight absolute left-0 flex h-11 w-11 cursor-pointer items-end justify-center rounded-lg bg-transparent p-0',
              isSeam ? 'bottom-[6px]' : 'bottom-[9px]',
            )}
            title={birdLabel}
            type="button"
            onClick={() => handleHop(bird.id)}
          >
            {showSpark && (
              <span
                aria-hidden="true"
                className={clsx(
                  'pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] leading-none font-bold',
                  isSeam ? 'text-blue-300' : 'text-action',
                )}
              >
                +
              </span>
            )}
            <BirdPixelSprite
              className="pointer-events-none h-11 w-11"
              plumage={bird.plumage}
              pose={pose}
              sex={bird.sex}
            />
          </button>
        )
      })}

      {/* Línea de suelo o costura entre bloque oscuro y claro */}
      {isSeam ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[6px]"
        >
          <div className="bg-canvas h-full w-full" />
          <div className="absolute top-0 right-0 left-0 h-[2px] bg-white/20" />
          {GROUND_TUFTS.map((tuft) => (
            <span
              key={tuft.left}
              className={clsx(
                'absolute bottom-[6px] w-[3px]',
                tuft.height,
                tuft.tone.includes('amber') ? 'bg-amber-300/40' : 'bg-emerald-400/45',
              )}
              style={{ left: tuft.left }}
            />
          ))}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-2 left-0 h-[2px]"
        >
          <div className="bg-input-outline/70 h-full w-full" />
          {GROUND_TUFTS.map((tuft) => (
            <span
              key={tuft.left}
              className={clsx('absolute bottom-[2px] w-[3px]', tuft.height, tuft.tone)}
              style={{ left: tuft.left }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
