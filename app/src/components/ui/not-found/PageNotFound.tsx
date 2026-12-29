import Link from 'next/link'
import { IoArrowBackOutline } from 'react-icons/io5'

import { buttonVariants } from '../button/Button'

interface PageNotFoundProps {
  title?: string
  description?: string
  backHref?: string
  backLabel?: string
}

export function PageNotFound({
  title = 'Registro no encontrado',
  description = 'La página o el ejemplar que buscas no existe o no está disponible.',
  backHref = '/',
  backLabel = 'Volver al inicio',
}: PageNotFoundProps) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center px-6 py-16 text-center">
      <span className="bg-surface border-input-outline text-secondary mb-4 rounded-full border px-3 py-1 font-mono text-xs font-semibold">
        404
      </span>
      <h1 className="text-primary text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-secondary mt-2 text-sm leading-relaxed">{description}</p>
      <Link
        className={buttonVariants({ variant: 'primary', className: 'mt-6 gap-2' })}
        href={backHref}
      >
        <IoArrowBackOutline className="h-4 w-4" />
        <span>{backLabel}</span>
      </Link>
    </div>
  )
}
