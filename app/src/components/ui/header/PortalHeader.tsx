'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IoLogOutOutline, IoPersonCircleOutline } from 'react-icons/io5'

import { RenacerLogo } from '../icons/RenacerLogo'
import { ThemeToggle } from '../theme-toggle/ThemeToggle'

import { signOut } from '@/lib'

interface PortalHeaderProps {
  variant: 'auth' | 'home'
}

/**
 * Cabecera única transparente superpuesta al split full-bleed
 * (misma altura que Header.tsx del workspace, sin duplicar logos).
 */
export function PortalHeader({ variant }: PortalHeaderProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <header
      aria-label="Cabecera principal"
      className="pointer-events-none absolute top-0 right-0 left-0 z-10 w-full"
    >
      <div className="tds-xs:h-14 flex h-9 w-full items-center justify-between font-semibold">
        {/* Izquierda: siempre sobre bg-hero-panel oscuro */}
        <div className="left-menu-container">
          <div className="left-menu-wrapper pointer-events-auto">
            {variant === 'home' ? (
              <>
                <Link className="focus-link inline-flex items-center" href="/">
                  <RenacerLogo inverted />
                </Link>

                <span className="pipe text-white/40">|</span>
                <Link
                  aria-current="page"
                  className="focus-link-hover tds-xs:h-8 tds-sm:px-4 relative inline-flex cursor-pointer items-center justify-center rounded px-0 py-1 font-semibold text-white transition-[color,background-color] duration-200 hover:bg-white/10"
                  href="/"
                >
                  Finca
                </Link>
              </>
            ) : (
              <RenacerLogo inverted />
            )}
          </div>
        </div>

        {/* Derecha: sobre oscuro en móvil (< lg) y sobre bg-canvas en desktop (lg:) */}
        <div className="right-menu-container">
          <div className="right-menu-wrapper pointer-events-auto">
            <div className="flex items-center gap-1">
              <ThemeToggle
                className="lg:text-primary lg:hover:bg-hover-overlay lg:hover:text-primary h-8 w-8 text-white hover:bg-white/10 hover:text-white"
                iconClassName="h-5 w-5 text-white lg:text-primary"
              />

              {variant === 'home' && (
                <>
                  <Link
                    aria-label="Cuenta y seguridad"
                    className="focus-link-hover lg:text-primary lg:hover:bg-hover-overlay inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-white transition-[color,background-color] duration-200 hover:bg-white/10"
                    href="/cuenta"
                    title="Cuenta y seguridad"
                  >
                    <IoPersonCircleOutline size={20} />
                  </Link>

                  <button
                    aria-label="Cerrar sesión"
                    className="focus-link-hover lg:text-primary lg:hover:bg-hover-overlay inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-white transition-[color,background-color] duration-200 hover:bg-white/10"
                    title="Cerrar sesión"
                    type="button"
                    onClick={handleSignOut}
                  >
                    <IoLogOutOutline size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
