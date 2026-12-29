export interface RenacerRoute {
  href: string
  label: string
  shortLabel: string
  tag: string
  description: string
}

export const RENACER_ROUTES: RenacerRoute[] = [
  {
    href: '/ejemplares',
    label: 'Directorio y búsqueda',
    shortLabel: 'Ejemplares',
    tag: 'Ejemplares activos',
    description: 'Busca por candado, placa, marcaje o padres y edita fichas.',
  },
  {
    href: '/genealogia',
    label: 'Árbol genealógico',
    shortLabel: 'Genealogía',
    tag: 'Linajes y parentesco',
    description: 'Consulta padres, abuelos, hermanos y descendencia.',
  },
  {
    href: '/desincorporados',
    label: 'Desincorporados',
    shortLabel: 'Desincorporados',
    tag: 'Archivo histórico',
    description: 'Revisa bajas, motivos y observaciones conservando la genética.',
  },
]
