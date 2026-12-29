import clsx from 'clsx'

interface RenacerLogoProps {
  className?: string
  inverted?: boolean
  showSublabel?: boolean
}

/**
 * Marca minimalista de Finca Renacer con isotipo geométrico de cresta/pluma estilizada.
 */
export function RenacerLogo({
  className,
  inverted = false,
  showSublabel = false,
}: RenacerLogoProps) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        aria-hidden="true"
        className="h-7 w-7 shrink-0"
        fill="none"
        viewBox="0 0 32 32"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          fill={inverted ? 'rgba(255,255,255,0.12)' : 'currentColor'}
          fillOpacity={inverted ? 1 : 0.08}
          height="32"
          rx="9"
          width="32"
        />
        <path
          d="M9 21.5C9 15.8 12.6 11.2 18.2 9.5C17.2 11.4 17.3 13 18.4 14.3C19.8 13.4 21.1 12.2 22.1 10.6C23 13.4 22.6 16.5 20.6 19.1C18.5 21.8 15.1 22.7 11.6 22.2L9 23.5V21.5Z"
          fill={inverted ? '#FFFFFF' : 'currentColor'}
        />
        <circle cx="19.2" cy="17.2" fill={inverted ? '#1b283b' : '#ffffff'} r="1.15" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={clsx(
            'text-[15px] font-bold tracking-[0.22em] uppercase',
            inverted ? 'text-white' : 'text-primary',
          )}
        >
          Renacer
        </span>
        {showSublabel && (
          <span
            className={clsx(
              'mt-0.5 text-[10px] font-medium tracking-[0.14em] uppercase',
              inverted ? 'text-white/60' : 'text-label',
            )}
          >
            Finca · Gallera
          </span>
        )}
      </span>
    </span>
  )
}
