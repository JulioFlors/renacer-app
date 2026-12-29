'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import {
  IoChevronForwardOutline,
  IoCloseOutline,
  IoHomeOutline,
  IoLogOutOutline,
  IoPersonCircleOutline,
} from 'react-icons/io5'
import clsx from 'clsx'

import { ThemeToggle } from '../theme-toggle/ThemeToggle'

import { handleAccessibility, motionProps } from './Sidebar.utils'

import { RENACER_ROUTES } from '@/config'
import { signOut } from '@/lib'
import { useUIStore } from '@/store'

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen)
  const closeSidebar = useUIStore((state) => state.closeSidebar)

  const navRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    return handleAccessibility(isSidebarOpen, navRef, closeSidebar)
  }, [isSidebarOpen, closeSidebar])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 75rem)') // tds-xl

    const handleResize = (e: MediaQueryListEvent) => {
      if (e.matches && isSidebarOpen) {
        closeSidebar()
      }
    }

    mediaQuery.addEventListener('change', handleResize)

    if (mediaQuery.matches && isSidebarOpen) {
      closeSidebar()
    }

    return () => mediaQuery.removeEventListener('change', handleResize)
  }, [isSidebarOpen, closeSidebar])

  const handleSignOut = async () => {
    closeSidebar()
    await signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <div>
      {isSidebarOpen && <div className="fixed top-0 left-0 z-20 h-dvh w-dvw bg-black opacity-30" />}

      {isSidebarOpen && (
        <div
          className="fade-in fixed top-0 left-0 z-20 h-dvh w-dvw backdrop-blur-xs backdrop-filter"
          onClick={closeSidebar}
        />
      )}

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.nav
            key="sidebar-nav"
            ref={navRef}
            {...motionProps}
            aria-hidden={!isSidebarOpen}
            aria-label="Menú de navegación"
            aria-modal={isSidebarOpen}
            className="aceleracion-hardware bg-canvas fixed top-0 right-0 z-30 flex h-dvh w-[414px] max-w-[82.3vw] flex-col shadow-xl sm:min-w-[414px]"
            role="dialog"
          >
            {/* Cabecera minimalista de PristinoPlant: sin logo ni línea divisoria */}
            <div className="text-secondary tds-xs:mt-3 tds-xs:mb-5 sticky top-0 z-10 flex items-center justify-end px-7.5 py-2">
              <button
                aria-label="Cerrar menú"
                className="focus-link-hover header-sidebar cursor-pointer"
                type="button"
                onClick={closeSidebar}
              >
                <IoCloseOutline className="icon-close" />
              </button>
            </div>

            {/* Contenido minimalista de PristinoPlant: sin subdivisiones ni bordes */}
            <div className="mx-8 flex flex-1 flex-col items-start overflow-x-hidden pb-4 text-left">
              <div className="flex h-full w-full flex-col">
                <div className="flex w-full flex-1 flex-col">
                  {RENACER_ROUTES.map((route) => {
                    const isActive =
                      pathname === route.href || pathname.startsWith(`${route.href}/`)

                    return (
                      <Link
                        key={route.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={clsx(
                          'focus-sidebar-content group cursor-pointer px-3 py-2',
                          isActive && 'bg-hover-overlay',
                        )}
                        href={route.href}
                        onClick={closeSidebar}
                      >
                        {route.shortLabel}
                        <span className="text-secondary group-hover:text-primary transition-colors duration-300">
                          <IoChevronForwardOutline size={18} />
                        </span>
                      </Link>
                    )
                  })}

                  <Link
                    aria-label="Inicio"
                    className="focus-sidebar-content mt-4 justify-start! px-3 py-2"
                    href="/"
                    onClick={closeSidebar}
                  >
                    <IoHomeOutline className="h-5 w-5" />
                    <span className="ml-2 font-semibold">Inicio</span>
                  </Link>

                  <Link
                    aria-current={pathname === '/cuenta' ? 'page' : undefined}
                    aria-label="Cuenta"
                    className={clsx(
                      'focus-sidebar-content justify-start! px-3 py-2',
                      pathname === '/cuenta' && 'bg-hover-overlay',
                    )}
                    href="/cuenta"
                    onClick={closeSidebar}
                  >
                    <IoPersonCircleOutline className="h-5 w-5" />
                    <span className="ml-2 font-semibold">Cuenta</span>
                  </Link>

                  <ThemeToggle
                    isSidebar
                    className="px-3 py-2"
                    iconClassName="h-5 w-5"
                    label="Tema"
                  />

                  <button
                    aria-label="Cerrar sesión"
                    className="focus-sidebar-content mb-4! cursor-pointer justify-start! px-3 py-2"
                    type="button"
                    onClick={handleSignOut}
                  >
                    <IoLogOutOutline className="h-5 w-5" />
                    <span className="ml-2 font-semibold">Cerrar sesión</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  )
}
