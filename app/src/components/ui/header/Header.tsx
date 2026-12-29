'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'

import { RenacerLogo } from '../icons/RenacerLogo'

import { Navbar, type RenacerNavItem } from './Navbar'
import { Toolbar } from './Toolbar'

import { RENACER_ROUTES } from '@/config'
import { signOut } from '@/lib'

export function Header() {
  const pathname = usePathname()
  const router = useRouter()

  const [hoveredLink, setHoveredLink] = useState<HTMLElement | null>(null)
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navRef = useRef<HTMLElement | null>(null)

  const navItems: RenacerNavItem[] = useMemo(
    () =>
      RENACER_ROUTES.map((route) => ({
        key: route.href,
        label: route.shortLabel,
        href: route.href,
        isActive: pathname === route.href || pathname.startsWith(`${route.href}/`),
      })),
    [pathname],
  )

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const startClearHover = (delay = 100) => {
    clearCloseTimeout()
    closeTimeoutRef.current = setTimeout(() => {
      setHoveredLink(null)
    }, delay)
  }

  const handleItemHover = (element: HTMLElement) => {
    clearCloseTimeout()
    setHoveredLink(element)
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/auth/login')
    router.refresh()
  }

  useEffect(() => {
    return () => {
      clearCloseTimeout()
    }
  }, [])

  return (
    <header
      aria-label="Cabecera principal"
      className="bg-canvas fixed top-0 z-10 w-full"
      style={{ paddingRight: 'var(--scrollbar-width, 0.4px)' }}
      onMouseLeave={(e) => {
        if (e.clientY <= 0) return
        startClearHover()
      }}
    >
      <div className="tds-xs:h-14 relative z-10 flex h-9 w-full items-center justify-between font-semibold">
        {/* Izquierda: Logo | Finca */}
        <div className="left-menu-container">
          <div className="left-menu-wrapper">
            <Link
              className="focus-link inline-flex items-center"
              href="/"
              onClick={() => startClearHover(0)}
            >
              <RenacerLogo />
            </Link>

            <span className="pipe">|</span>
            <Link
              aria-current={pathname === '/' ? 'page' : undefined}
              className={clsx('focus-link-hover section-label')}
              href="/"
              onClick={() => startClearHover(0)}
            >
              Finca
            </Link>
          </div>
        </div>

        {/* Centro: 3 rutas centradas con animación de píldora */}
        <div className="tds-xl:block tds-xl:relative hidden h-full flex-1">
          <Navbar
            hoveredLink={hoveredLink}
            items={navItems}
            navRef={navRef}
            onItemHover={handleItemHover}
          />
        </div>

        {/* Derecha: Toolbar desktop / Menú móvil */}
        <div className="right-menu-container">
          <div className="right-menu-wrapper">
            <Toolbar onInteract={() => startClearHover(0)} onSignOut={handleSignOut} />
          </div>
        </div>
      </div>
    </header>
  )
}
