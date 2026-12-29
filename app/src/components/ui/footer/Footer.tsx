import clsx from 'clsx'

interface FooterProps {
  subtitle?: string
  className?: string
}

export function Footer({ subtitle, className }: FooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer className={clsx('bg-canvas mt-auto px-6 py-5 text-center', className)}>
      <p className="text-secondary/75 text-xs">
        Finca Renacer © {year}
        {subtitle ? ` · ${subtitle}` : ''}
      </p>
    </footer>
  )
}
