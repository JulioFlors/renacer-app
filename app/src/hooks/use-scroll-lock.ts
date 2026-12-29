import { useEffect } from 'react'

export const useScrollLock = (isLocked: boolean) => {
  useEffect(() => {
    if (!isLocked) return

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`)
    document.body.style.overflow = 'hidden'
    document.body.style.paddingRight = `${scrollbarWidth}px`

    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
      document.documentElement.style.removeProperty('--scrollbar-width')
    }
  }, [isLocked])
}
