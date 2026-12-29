'use client'

import clsx from 'clsx'
import Link from 'next/link'
import { useCallback, useEffect, useRef } from 'react'

export interface RenacerNavItem {
  key: string
  label: string
  href: string
  isActive: boolean
}

interface NavbarProps {
  items: RenacerNavItem[]
  hoveredLink: HTMLElement | null
  onItemHover: (element: HTMLElement) => void
  navRef: React.RefObject<HTMLElement | null>
}

export function Navbar({ items, hoveredLink, onItemHover, navRef }: NavbarProps) {
  const hoveredRef = useRef<HTMLDivElement>(null)

  const updatePillPosition = useCallback(
    (shouldAnimate: boolean) => {
      if (hoveredLink && hoveredRef.current && navRef.current) {
        const rect = hoveredLink.getBoundingClientRect()
        const menuRect = navRef.current.getBoundingClientRect()

        const firstLink = navRef.current.querySelector('.nav-link')
        const linkHeight = firstLink ? (firstLink as HTMLElement).offsetHeight : rect.height

        if (shouldAnimate) {
          hoveredRef.current.style.transition = ''
        } else {
          hoveredRef.current.style.transition = 'none'
        }

        hoveredRef.current.style.width = `${rect.width}px`
        hoveredRef.current.style.transform = `translateX(${rect.left - menuRect.left}px)`
        hoveredRef.current.style.height = `${linkHeight + 4}px`
        hoveredRef.current.style.opacity = '1'
      } else if (hoveredRef.current) {
        hoveredRef.current.style.opacity = '0'
      }
    },
    [hoveredLink, navRef],
  )

  useEffect(() => {
    updatePillPosition(true)
  }, [updatePillPosition])

  useEffect(() => {
    if (!hoveredLink) return

    const handleResize = () => {
      window.requestAnimationFrame(() => updatePillPosition(false))
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleResize)
    }
  }, [hoveredLink, updatePillPosition])

  return (
    <>
      {/* Píldora flotante (hover) idéntica al Navbar de PristinoPlant */}
      <div
        ref={hoveredRef}
        aria-hidden="true"
        className="bg-hover-overlay text-primary pointer-events-none absolute top-[20%] bottom-0 w-auto rounded opacity-0 transition-[transform,width,height,opacity] duration-300 ease-out will-change-transform"
      />

      <nav
        ref={navRef}
        aria-label="Navegación Principal"
        className="tds-xs:h-14 flex h-9 w-full flex-1 items-center justify-center px-12"
      >
        {items.map((item) => (
          <Link
            key={item.key}
            aria-current={item.isActive ? 'page' : undefined}
            className={clsx(
              'nav-link focus-link-hover bg-transparent!',
              item.isActive && 'text-primary',
            )}
            href={item.href}
            onFocus={(e) => onItemHover(e.currentTarget)}
            onMouseEnter={(e) => onItemHover(e.currentTarget)}
          >
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
