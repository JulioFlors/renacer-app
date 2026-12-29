'use client'

import Link from 'next/link'
import { IoHomeOutline, IoLogOutOutline, IoPersonCircleOutline } from 'react-icons/io5'

import { SidebarTrigger } from '../sidebar/SidebarTrigger'
import { ThemeToggle } from '../theme-toggle/ThemeToggle'

interface ToolbarProps {
  onSignOut: () => void
  onInteract?: () => void
}

export function Toolbar({ onSignOut, onInteract }: ToolbarProps) {
  return (
    <>
      <div className="tds-xl:flex hidden items-center gap-1">
        <Link
          aria-label="Inicio"
          className="focus-link-hover toolbar-icon"
          href="/"
          title="Inicio"
          onClick={() => onInteract?.()}
        >
          <IoHomeOutline size={20} />
        </Link>

        <Link
          aria-label="Cuenta y seguridad"
          className="focus-link-hover toolbar-icon"
          href="/cuenta"
          title="Cuenta y seguridad"
          onClick={() => onInteract?.()}
        >
          <IoPersonCircleOutline size={20} />
        </Link>

        <ThemeToggle onInteract={onInteract} />

        <button
          aria-label="Cerrar sesión"
          className="focus-link-hover toolbar-icon mr-4"
          title="Cerrar sesión"
          type="button"
          onClick={() => {
            onInteract?.()
            onSignOut()
          }}
        >
          <IoLogOutOutline size={20} />
        </button>
      </div>

      <SidebarTrigger className="tds-xl:hidden" onInteract={onInteract} />
    </>
  )
}
