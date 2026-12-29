import * as React from 'react'
import clsx from 'clsx'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean | string
}

/**
 * Componente Textarea estandarizado para PristinoPlant.
 * Comparte la misma estética que el componente Input.
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={error ? 'true' : undefined}
        className={clsx(
          // Layout & Base
          'bg-input min-h-[100px] w-full rounded px-3 py-2 text-sm leading-6 font-medium transition-[color,background-color,border-color] duration-200',
          // Outline / Border base
          'outline-solid outline-input-outline outline-1 -outline-offset-1',
          // Focus state (1px solid con color de accesibilidad, sin transición)
          'focus:outline-accessibility focus:z-10',
          // Error state (Prioridad sobre los anteriores con colores estándar de auth)
          error && 'outline-1! -outline-offset-1! outline-red-800/75! dark:outline-red-400/75!',
          // Custom overrides
          className,
        )}
        {...props}
      />
    )
  },
)

Textarea.displayName = 'Textarea'

export { Textarea }
