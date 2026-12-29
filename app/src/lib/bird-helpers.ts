export interface BirdCodeSource {
  lockNumber: string | null
  plateNumber: string | null
  markNumber: string | null
  name?: string | null
}

/**
 * Devuelve el identificador principal legible de un ejemplar siguiendo la prioridad:
 * Candado -> Placa -> Marcaje.
 */
export function getPrimaryCode(bird: BirdCodeSource): { label: string; value: string } {
  if (bird.lockNumber) {
    return { label: 'Candado', value: bird.lockNumber }
  }

  if (bird.plateNumber) {
    return { label: 'Placa', value: bird.plateNumber }
  }

  if (bird.markNumber) {
    return { label: 'Marcaje', value: bird.markNumber }
  }

  return { label: 'Sin código', value: '—' }
}

/**
 * Devuelve un texto corto con el código principal (y nombre/apodo si existe).
 */
export function getBirdDisplayTitle(bird: BirdCodeSource): string {
  const code = getPrimaryCode(bird)
  const codeText = `${code.label} ${code.value}`

  if (bird.name && bird.name.trim().length > 0) {
    return `${bird.name.trim()} · ${codeText}`
  }

  return codeText
}

/**
 * Formatea una fecha ISO o Date a formato local legible en español (es-VE).
 */
export function formatShortDate(value: string | Date | null | undefined): string {
  if (!value) return '—'

  const date = typeof value === 'string' ? new Date(value) : value

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/**
 * Convierte un valor Date/ISO al formato YYYY-MM-DD para inputs type="date".
 */
export function toDateInputValue(value?: string | Date | null): string {
  if (!value) {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const date = typeof value === 'string' ? new Date(value) : value

  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().split('T')[0]
}
