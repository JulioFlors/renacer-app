'use client'

import clsx from 'clsx'
import { AnimatePresence, motion } from 'motion/react'
import { ReactNode } from 'react'

export interface FormFieldProps {
  label: string
  htmlFor: string
  children: ReactNode // Etiqueta HTML <input> o <select>
  error?: string
  required?: boolean
  className?: string
}

export function FormField({ label, htmlFor, children, error, className }: FormFieldProps) {
  return (
    <div className={clsx('flex flex-col', className)}>
      <label
        className="text-secondary mb-1.5 w-fit cursor-pointer text-sm leading-5 font-semibold tracking-wide"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.span
            key="field-error"
            animate={{ height: 'auto', marginTop: 6, opacity: 1, y: 0 }}
            className="block overflow-hidden text-[11px] font-medium tracking-wide text-red-800/75 dark:text-red-400/75"
            exit={{ height: 0, marginTop: 0, opacity: 0, y: -4 }}
            initial={{ height: 0, marginTop: 0, opacity: 0, y: -4 }}
            role="alert"
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
