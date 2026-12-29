import { z } from 'zod'

const BIRD_SEX_VALUES = ['MALE', 'FEMALE'] as const
const BIRD_STATUS_VALUES = ['ACTIVE', 'DECOMMISSIONED'] as const
const PLUMAGE_VALUES = [
  'ZAMBO_COLORADO',
  'ZAMBO_NEGRO',
  'JIRO',
  'JABAO_CENIZO',
  'JABAO_DORADO',
  'MARANON',
  'PINTO',
] as const
const DECOMMISSION_REASON_VALUES = [
  'DIED_IN_FIGHT',
  'DIED_ILLNESS',
  'DIED_ACCIDENT',
  'DIED_NATURAL',
  'SOLD',
  'GIFTED',
  'LOST_STOLEN',
  'OTHER',
] as const

export function normalizeCode(value: string | null | undefined): string | null {
  if (!value) return null

  const trimmed = value.trim()

  return trimmed.length > 0 ? trimmed : null
}

export function normalizeOptionalText(value: string | null | undefined): string | null {
  if (!value) return null

  const trimmed = value.trim()

  return trimmed.length > 0 ? trimmed : null
}

export const birdFormSchema = z
  .object({
    lockNumber: z.string().max(40, 'Máximo 40 caracteres').optional().or(z.literal('')),
    plateNumber: z.string().max(40, 'Máximo 40 caracteres').optional().or(z.literal('')),
    markNumber: z.string().max(40, 'Máximo 40 caracteres').optional().or(z.literal('')),
    sex: z.enum(BIRD_SEX_VALUES, {
      message: 'Selecciona el sexo del ejemplar.',
    }),
    name: z.string().max(80, 'Máximo 80 caracteres').optional().or(z.literal('')),
    plumage: z.enum(PLUMAGE_VALUES, {
      message: 'Selecciona un tipo de plumaje.',
    }),
    plumageDetail: z.string().max(80, 'Máximo 80 caracteres').optional().or(z.literal('')),
    bloodline: z.string().max(80, 'Máximo 80 caracteres').optional().or(z.literal('')),
    weightGrams: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine(
        (val) => {
          if (!val || val.trim() === '') return true
          const num = Number(val)

          return Number.isFinite(num) && num > 0 && num < 20000
        },
        { message: 'Ingresa un peso válido en gramos (ej. 1850).' },
      ),
    recordDate: z.string().min(1, 'La fecha es obligatoria.'),
    notes: z.string().max(1500, 'Máximo 1500 caracteres').optional().or(z.literal('')),
    fatherId: z.string().optional().or(z.literal('')),
    motherId: z.string().optional().or(z.literal('')),
    // Solo se usan en creación rápida de progenitor histórico (opcional)
    initialStatus: z.enum(BIRD_STATUS_VALUES).optional(),
    initialDecommissionReason: z.enum(DECOMMISSION_REASON_VALUES).optional(),
    initialDecommissionNotes: z.string().max(1000).optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    const lock = normalizeCode(data.lockNumber)
    const plate = normalizeCode(data.plateNumber)
    const mark = normalizeCode(data.markNumber)

    if (!lock && !plate && !mark) {
      const msg = 'Debes indicar al menos un identificador: candado, placa o marcaje.'

      ctx.addIssue({ code: 'custom', path: ['lockNumber'], message: msg })
    }

    if (data.initialStatus === 'DECOMMISSIONED') {
      if (!data.initialDecommissionReason) {
        ctx.addIssue({
          code: 'custom',
          path: ['initialDecommissionReason'],
          message: 'Indica el motivo de desincorporación.',
        })
      }

      if (!normalizeOptionalText(data.initialDecommissionNotes)) {
        ctx.addIssue({
          code: 'custom',
          path: ['initialDecommissionNotes'],
          message: 'Describe brevemente las circunstancias de desincorporación.',
        })
      }
    }
  })

export type BirdFormInput = z.infer<typeof birdFormSchema>

export const decommissionSchema = z.object({
  id: z.string().min(1, 'ID inválido.'),
  reason: z.enum(DECOMMISSION_REASON_VALUES, {
    message: 'Selecciona un motivo de desincorporación.',
  }),
  decommissionedAt: z.string().min(1, 'La fecha de baja es obligatoria.'),
  notes: z
    .string()
    .trim()
    .min(3, 'Escribe una observación detallando las circunstancias (mín. 3 caracteres).')
    .max(1500, 'Máximo 1500 caracteres.'),
})

export type DecommissionFormInput = z.infer<typeof decommissionSchema>
