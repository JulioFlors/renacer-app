'use server'

import type { BirdSex, BirdStatus, DecommissionReason, PlumageType } from '@package/database/enums'
import type {
  ActionResult,
  BirdDashboardCounts,
  BirdDetail,
  BirdParentBrief,
  BirdSearchFilters,
  BirdSummary,
} from '@/interfaces'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { Prisma, prisma } from '@package/database'

import {
  birdFormSchema,
  decommissionSchema,
  normalizeCode,
  normalizeOptionalText,
  type BirdFormInput,
  type DecommissionFormInput,
} from './bird-schemas'

import { auth } from '@/lib/server'

const PARENT_BRIEF_SELECT = {
  id: true,
  lockNumber: true,
  plateNumber: true,
  markNumber: true,
  name: true,
  sex: true,
  plumage: true,
  bloodline: true,
  status: true,
} satisfies Prisma.BirdSelect

const BIRD_SUMMARY_SELECT = {
  id: true,
  lockNumber: true,
  plateNumber: true,
  markNumber: true,
  sex: true,
  name: true,
  plumage: true,
  plumageDetail: true,
  bloodline: true,
  weightGrams: true,
  recordDate: true,
  notes: true,
  status: true,
  decommissionReason: true,
  decommissionedAt: true,
  decommissionNotes: true,
  fatherId: true,
  motherId: true,
  createdAt: true,
  updatedAt: true,
  father: { select: PARENT_BRIEF_SELECT },
  mother: { select: PARENT_BRIEF_SELECT },
  _count: {
    select: {
      fatheredOffspring: true,
      motheredOffspring: true,
    },
  },
} satisfies Prisma.BirdSelect

type BirdSummaryPayload = Prisma.BirdGetPayload<{ select: typeof BIRD_SUMMARY_SELECT }>

function mapBirdSummary(row: BirdSummaryPayload): BirdSummary {
  return {
    id: row.id,
    lockNumber: row.lockNumber,
    plateNumber: row.plateNumber,
    markNumber: row.markNumber,
    sex: row.sex,
    name: row.name,
    plumage: row.plumage,
    plumageDetail: row.plumageDetail,
    bloodline: row.bloodline,
    weightGrams: row.weightGrams,
    recordDate: row.recordDate.toISOString(),
    notes: row.notes,
    status: row.status,
    decommissionReason: row.decommissionReason,
    decommissionedAt: row.decommissionedAt ? row.decommissionedAt.toISOString() : null,
    decommissionNotes: row.decommissionNotes,
    fatherId: row.fatherId,
    motherId: row.motherId,
    father: row.father,
    mother: row.mother,
    offspringCount: row._count.fatheredOffspring + row._count.motheredOffspring,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

async function requireAdminSession(): Promise<{ ok: boolean; userId?: string; message?: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    return { ok: false, message: 'Tu sesión ha expirado. Inicia sesión nuevamente.' }
  }

  if (session.user.role !== 'ADMIN') {
    return { ok: false, message: 'No tienes permisos para realizar esta acción.' }
  }

  return { ok: true, userId: session.user.id }
}

function parseDateInput(value: string): Date {
  const normalized = value.includes('T') ? value : `${value}T12:00:00.000Z`
  const date = new Date(normalized)

  if (Number.isNaN(date.getTime())) {
    return new Date()
  }

  return date
}

function parseUniqueError(error: Prisma.PrismaClientKnownRequestError): ActionResult<never> {
  const target = error.meta?.target
  const fields = Array.isArray(target) ? target.map(String) : target ? [String(target)] : []

  if (fields.some((f) => f.includes('lockNumber'))) {
    return {
      ok: false,
      message: 'Ese Nro de candado ya pertenece a otro ejemplar (incluyendo desincorporados).',
      fieldErrors: { lockNumber: 'Este Nro de candado ya está registrado.' },
    }
  }

  if (fields.some((f) => f.includes('plateNumber'))) {
    return {
      ok: false,
      message: 'Ese Nro de placa ya pertenece a otro ejemplar (incluyendo desincorporados).',
      fieldErrors: { plateNumber: 'Este Nro de placa ya está registrado.' },
    }
  }

  if (fields.some((f) => f.includes('markNumber'))) {
    return {
      ok: false,
      message: 'Ese Nro de marcaje ya pertenece a otro ejemplar (incluyendo desincorporados).',
      fieldErrors: { markNumber: 'Este Nro de marcaje ya está registrado.' },
    }
  }

  return {
    ok: false,
    message: 'Uno de los identificadores ya existe en el registro histórico.',
  }
}

function revalidateAllBirdRoutes(birdId?: string) {
  revalidatePath('/')
  revalidatePath('/ejemplares')
  revalidatePath('/genealogia')
  revalidatePath('/desincorporados')

  if (birdId) {
    revalidatePath(`/ejemplares/${birdId}`)
  }
}

/**
 * Recorre ancestros de un posible progenitor para evitar ciclos genealógicos.
 */
async function createsGenealogyCycle(
  targetId: string,
  candidateParentId: string,
): Promise<boolean> {
  if (targetId === candidateParentId) return true

  const visited = new Set<string>()
  const queue: string[] = [candidateParentId]
  let depth = 0

  while (queue.length > 0 && depth < 25) {
    const batch = queue.splice(0, queue.length).filter((id) => !visited.has(id))

    if (batch.length === 0) break

    for (const id of batch) {
      if (id === targetId) return true
      visited.add(id)
    }

    const rows = await prisma.bird.findMany({
      where: { id: { in: batch } },
      select: { fatherId: true, motherId: true },
    })

    for (const row of rows) {
      if (row.fatherId && !visited.has(row.fatherId)) queue.push(row.fatherId)
      if (row.motherId && !visited.has(row.motherId)) queue.push(row.motherId)
    }

    depth += 1
  }

  return false
}

async function validateParents(
  fatherId: string | null,
  motherId: string | null,
  currentBirdId?: string,
): Promise<ActionResult<never> | null> {
  if (fatherId) {
    if (currentBirdId && fatherId === currentBirdId) {
      return {
        ok: false,
        message: 'Un ejemplar no puede ser su propio padre.',
        fieldErrors: { fatherId: 'No puede ser su propio padre.' },
      }
    }

    const father = await prisma.bird.findUnique({
      where: { id: fatherId },
      select: { id: true, sex: true },
    })

    if (!father) {
      return {
        ok: false,
        message: 'El padre seleccionado no existe.',
        fieldErrors: { fatherId: 'Padre no encontrado.' },
      }
    }

    if (father.sex !== 'MALE') {
      return {
        ok: false,
        message: 'El padre seleccionado debe ser un ejemplar Macho.',
        fieldErrors: { fatherId: 'Debe seleccionar un Macho.' },
      }
    }

    if (currentBirdId && (await createsGenealogyCycle(currentBirdId, fatherId))) {
      return {
        ok: false,
        message: 'No se puede asignar un descendiente como padre (genera un ciclo genealógico).',
        fieldErrors: { fatherId: 'Asignación inválida: ciclo genealógico.' },
      }
    }
  }

  if (motherId) {
    if (currentBirdId && motherId === currentBirdId) {
      return {
        ok: false,
        message: 'Un ejemplar no puede ser su propia madre.',
        fieldErrors: { motherId: 'No puede ser su propia madre.' },
      }
    }

    const mother = await prisma.bird.findUnique({
      where: { id: motherId },
      select: { id: true, sex: true },
    })

    if (!mother) {
      return {
        ok: false,
        message: 'La madre seleccionada no existe.',
        fieldErrors: { motherId: 'Madre no encontrada.' },
      }
    }

    if (mother.sex !== 'FEMALE') {
      return {
        ok: false,
        message: 'La madre seleccionada debe ser un ejemplar Hembra.',
        fieldErrors: { motherId: 'Debe seleccionar una Hembra.' },
      }
    }

    if (currentBirdId && (await createsGenealogyCycle(currentBirdId, motherId))) {
      return {
        ok: false,
        message: 'No se puede asignar un descendiente como madre (genera un ciclo genealógico).',
        fieldErrors: { motherId: 'Asignación inválida: ciclo genealógico.' },
      }
    }
  }

  return null
}

export async function getDashboardCounts(): Promise<BirdDashboardCounts> {
  const [activeMales, activeFemales, decommissionedCount] = await Promise.all([
    prisma.bird.count({ where: { status: 'ACTIVE', sex: 'MALE' } }),
    prisma.bird.count({ where: { status: 'ACTIVE', sex: 'FEMALE' } }),
    prisma.bird.count({ where: { status: 'DECOMMISSIONED' } }),
  ])

  const activeCount = activeMales + activeFemales

  return {
    activeCount,
    activeMales,
    activeFemales,
    decommissionedCount,
    totalCount: activeCount + decommissionedCount,
  }
}

export async function getHomeShowcaseBirds(limit = 3): Promise<BirdParentBrief[]> {
  return prisma.bird.findMany({
    where: { status: 'ACTIVE' },
    select: PARENT_BRIEF_SELECT,
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}

export async function searchBirds(
  filters: BirdSearchFilters = {},
): Promise<ActionResult<BirdSummary[]>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  const where: Prisma.BirdWhereInput = {}

  if (filters.status && filters.status !== 'ALL') {
    where.status = filters.status as BirdStatus
  }

  if (filters.sex && filters.sex !== 'ALL') {
    where.sex = filters.sex as BirdSex
  }

  if (filters.plumage && filters.plumage !== 'ALL') {
    where.plumage = filters.plumage as PlumageType
  }

  if (filters.decommissionReason && filters.decommissionReason !== 'ALL') {
    where.decommissionReason = filters.decommissionReason as DecommissionReason
  }

  const query = filters.query?.trim()

  if (query && query.length > 0) {
    where.OR = [
      { lockNumber: { contains: query, mode: 'insensitive' } },
      { plateNumber: { contains: query, mode: 'insensitive' } },
      { markNumber: { contains: query, mode: 'insensitive' } },
      { name: { contains: query, mode: 'insensitive' } },
      { bloodline: { contains: query, mode: 'insensitive' } },
      { plumageDetail: { contains: query, mode: 'insensitive' } },
      { notes: { contains: query, mode: 'insensitive' } },
      { decommissionNotes: { contains: query, mode: 'insensitive' } },
      {
        father: {
          OR: [
            { lockNumber: { contains: query, mode: 'insensitive' } },
            { plateNumber: { contains: query, mode: 'insensitive' } },
            { markNumber: { contains: query, mode: 'insensitive' } },
            { name: { contains: query, mode: 'insensitive' } },
          ],
        },
      },
      {
        mother: {
          OR: [
            { lockNumber: { contains: query, mode: 'insensitive' } },
            { plateNumber: { contains: query, mode: 'insensitive' } },
            { markNumber: { contains: query, mode: 'insensitive' } },
            { name: { contains: query, mode: 'insensitive' } },
          ],
        },
      },
    ]
  }

  try {
    const orderBy: Prisma.BirdOrderByWithRelationInput[] =
      filters.status === 'DECOMMISSIONED'
        ? [{ decommissionedAt: 'desc' }, { updatedAt: 'desc' }]
        : [{ recordDate: 'desc' }, { createdAt: 'desc' }]

    const rows = await prisma.bird.findMany({
      where,
      select: BIRD_SUMMARY_SELECT,
      orderBy,
      take: 250,
    })

    return { ok: true, data: rows.map(mapBirdSummary) }
  } catch (error) {
    console.error('❌ Error buscando ejemplares:', error)

    return { ok: false, message: 'No se pudo consultar el registro de ejemplares.' }
  }
}

export async function getBirdDetail(id: string): Promise<ActionResult<BirdDetail>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  try {
    const row = await prisma.bird.findUnique({
      where: { id },
      select: {
        ...BIRD_SUMMARY_SELECT,
        father: {
          select: {
            ...PARENT_BRIEF_SELECT,
            father: { select: PARENT_BRIEF_SELECT },
            mother: { select: PARENT_BRIEF_SELECT },
          },
        },
        mother: {
          select: {
            ...PARENT_BRIEF_SELECT,
            father: { select: PARENT_BRIEF_SELECT },
            mother: { select: PARENT_BRIEF_SELECT },
          },
        },
      },
    })

    if (!row) {
      return { ok: false, message: 'Ejemplar no encontrado.' }
    }

    const [fullSiblings, halfSiblingsPaternal, halfSiblingsMaternal, offspring] = await Promise.all(
      [
        row.fatherId && row.motherId
          ? prisma.bird.findMany({
              where: {
                id: { not: row.id },
                fatherId: row.fatherId,
                motherId: row.motherId,
              },
              select: PARENT_BRIEF_SELECT,
              orderBy: { recordDate: 'desc' },
            })
          : Promise.resolve<BirdParentBrief[]>([]),
        row.fatherId
          ? prisma.bird.findMany({
              where: {
                id: { not: row.id },
                fatherId: row.fatherId,
                ...(row.motherId ? { NOT: { motherId: row.motherId } } : {}),
              },
              select: PARENT_BRIEF_SELECT,
              orderBy: { recordDate: 'desc' },
            })
          : Promise.resolve<BirdParentBrief[]>([]),
        row.motherId
          ? prisma.bird.findMany({
              where: {
                id: { not: row.id },
                motherId: row.motherId,
                ...(row.fatherId ? { NOT: { fatherId: row.fatherId } } : {}),
              },
              select: PARENT_BRIEF_SELECT,
              orderBy: { recordDate: 'desc' },
            })
          : Promise.resolve<BirdParentBrief[]>([]),
        prisma.bird.findMany({
          where: {
            OR: [{ fatherId: row.id }, { motherId: row.id }],
          },
          select: PARENT_BRIEF_SELECT,
          orderBy: { recordDate: 'desc' },
        }),
      ],
    )

    const detail: BirdDetail = {
      id: row.id,
      lockNumber: row.lockNumber,
      plateNumber: row.plateNumber,
      markNumber: row.markNumber,
      sex: row.sex,
      name: row.name,
      plumage: row.plumage,
      plumageDetail: row.plumageDetail,
      bloodline: row.bloodline,
      weightGrams: row.weightGrams,
      recordDate: row.recordDate.toISOString(),
      notes: row.notes,
      status: row.status,
      decommissionReason: row.decommissionReason,
      decommissionedAt: row.decommissionedAt ? row.decommissionedAt.toISOString() : null,
      decommissionNotes: row.decommissionNotes,
      fatherId: row.fatherId,
      motherId: row.motherId,
      father: row.father,
      mother: row.mother,
      offspringCount: row._count.fatheredOffspring + row._count.motheredOffspring,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      fullSiblings,
      halfSiblingsPaternal,
      halfSiblingsMaternal,
      offspring,
    }

    return { ok: true, data: detail }
  } catch (error) {
    console.error('❌ Error cargando detalle del ejemplar:', error)

    return { ok: false, message: 'No se pudo cargar la ficha del ejemplar.' }
  }
}

export async function getParentOptions(
  sex?: BirdSex,
  excludeId?: string,
): Promise<ActionResult<BirdParentBrief[]>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  try {
    const rows = await prisma.bird.findMany({
      where: {
        ...(sex ? { sex } : {}),
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: PARENT_BRIEF_SELECT,
      orderBy: [{ status: 'asc' }, { recordDate: 'desc' }, { createdAt: 'desc' }],
      take: 300,
    })

    return { ok: true, data: rows }
  } catch (error) {
    console.error('❌ Error cargando opciones de progenitores:', error)

    return { ok: false, message: 'No se pudo cargar la lista de ejemplares.' }
  }
}

export async function createBird(rawInput: BirdFormInput): Promise<ActionResult<BirdSummary>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  const parsed = birdFormSchema.safeParse(rawInput)

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}

    for (const issue of parsed.error.issues) {
      const key = issue.path[0]

      if (key && typeof key === 'string' && !fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }

    return {
      ok: false,
      message: parsed.error.issues[0]?.message || 'Revisa los campos del formulario.',
      fieldErrors,
    }
  }

  const data = parsed.data
  const fatherId = normalizeOptionalText(data.fatherId)
  const motherId = normalizeOptionalText(data.motherId)

  const parentError = await validateParents(fatherId, motherId)

  if (parentError) return parentError

  const isInitialDecommissioned = data.initialStatus === 'DECOMMISSIONED'

  try {
    const created = await prisma.bird.create({
      data: {
        lockNumber: normalizeCode(data.lockNumber),
        plateNumber: normalizeCode(data.plateNumber),
        markNumber: normalizeCode(data.markNumber),
        sex: data.sex,
        name: normalizeOptionalText(data.name),
        plumage: data.plumage,
        plumageDetail: normalizeOptionalText(data.plumageDetail),
        bloodline: normalizeOptionalText(data.bloodline),
        weightGrams:
          data.weightGrams && data.weightGrams.trim() !== '' ? Number(data.weightGrams) : null,
        recordDate: parseDateInput(data.recordDate),
        notes: normalizeOptionalText(data.notes),
        fatherId,
        motherId,
        status: isInitialDecommissioned ? 'DECOMMISSIONED' : 'ACTIVE',
        decommissionReason: isInitialDecommissioned ? data.initialDecommissionReason : null,
        decommissionedAt: isInitialDecommissioned ? parseDateInput(data.recordDate) : null,
        decommissionNotes: isInitialDecommissioned
          ? normalizeOptionalText(data.initialDecommissionNotes)
          : null,
      },
      select: BIRD_SUMMARY_SELECT,
    })

    revalidateAllBirdRoutes(created.id)

    return {
      ok: true,
      message: 'Ejemplar registrado correctamente.',
      data: mapBirdSummary(created),
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return parseUniqueError(error)
    }

    console.error('❌ Error creando ejemplar:', error)

    return { ok: false, message: 'No se pudo registrar el ejemplar.' }
  }
}

export async function updateBird(
  id: string,
  rawInput: BirdFormInput,
): Promise<ActionResult<BirdSummary>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  const parsed = birdFormSchema.safeParse(rawInput)

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}

    for (const issue of parsed.error.issues) {
      const key = issue.path[0]

      if (key && typeof key === 'string' && !fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }

    return {
      ok: false,
      message: parsed.error.issues[0]?.message || 'Revisa los campos del formulario.',
      fieldErrors,
    }
  }

  const existing = await prisma.bird.findUnique({
    where: { id },
    select: {
      id: true,
      sex: true,
      _count: {
        select: {
          fatheredOffspring: true,
          motheredOffspring: true,
        },
      },
    },
  })

  if (!existing) {
    return { ok: false, message: 'El ejemplar que intentas editar no existe.' }
  }

  const data = parsed.data

  if (existing.sex !== data.sex) {
    const hasOffspring = existing._count.fatheredOffspring + existing._count.motheredOffspring > 0

    if (hasOffspring) {
      return {
        ok: false,
        message: 'No puedes cambiar el sexo porque este ejemplar ya tiene hijos registrados.',
        fieldErrors: { sex: 'Tiene descendencia vinculada.' },
      }
    }
  }

  const fatherId = normalizeOptionalText(data.fatherId)
  const motherId = normalizeOptionalText(data.motherId)
  const parentError = await validateParents(fatherId, motherId, id)

  if (parentError) return parentError

  try {
    const updated = await prisma.bird.update({
      where: { id },
      data: {
        lockNumber: normalizeCode(data.lockNumber),
        plateNumber: normalizeCode(data.plateNumber),
        markNumber: normalizeCode(data.markNumber),
        sex: data.sex,
        name: normalizeOptionalText(data.name),
        plumage: data.plumage,
        plumageDetail: normalizeOptionalText(data.plumageDetail),
        bloodline: normalizeOptionalText(data.bloodline),
        weightGrams:
          data.weightGrams && data.weightGrams.trim() !== '' ? Number(data.weightGrams) : null,
        recordDate: parseDateInput(data.recordDate),
        notes: normalizeOptionalText(data.notes),
        fatherId,
        motherId,
      },
      select: BIRD_SUMMARY_SELECT,
    })

    revalidateAllBirdRoutes(updated.id)

    return {
      ok: true,
      message: 'Ficha actualizada correctamente.',
      data: mapBirdSummary(updated),
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return parseUniqueError(error)
    }

    console.error('❌ Error actualizando ejemplar:', error)

    return { ok: false, message: 'No se pudo actualizar el ejemplar.' }
  }
}

export async function decommissionBird(
  rawInput: DecommissionFormInput,
): Promise<ActionResult<BirdSummary>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  const parsed = decommissionSchema.safeParse(rawInput)

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}

    for (const issue of parsed.error.issues) {
      const key = issue.path[0]

      if (key && typeof key === 'string' && !fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }

    return {
      ok: false,
      message: parsed.error.issues[0]?.message || 'Revisa los datos de desincorporación.',
      fieldErrors,
    }
  }

  try {
    const updated = await prisma.bird.update({
      where: { id: parsed.data.id },
      data: {
        status: 'DECOMMISSIONED',
        decommissionReason: parsed.data.reason,
        decommissionedAt: parseDateInput(parsed.data.decommissionedAt),
        decommissionNotes: parsed.data.notes.trim(),
      },
      select: BIRD_SUMMARY_SELECT,
    })

    revalidateAllBirdRoutes(updated.id)

    return {
      ok: true,
      message: 'Ejemplar desincorporado. Su historial y genealogía permanecen guardados.',
      data: mapBirdSummary(updated),
    }
  } catch (error) {
    console.error('❌ Error desincorporando ejemplar:', error)

    return { ok: false, message: 'No se pudo desincorporar el ejemplar.' }
  }
}

export async function reactivateBird(id: string): Promise<ActionResult<BirdSummary>> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  try {
    const updated = await prisma.bird.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        decommissionReason: null,
        decommissionedAt: null,
        decommissionNotes: null,
      },
      select: BIRD_SUMMARY_SELECT,
    })

    revalidateAllBirdRoutes(updated.id)

    return {
      ok: true,
      message: 'Ejemplar reactivado correctamente.',
      data: mapBirdSummary(updated),
    }
  } catch (error) {
    console.error('❌ Error reactivando ejemplar:', error)

    return { ok: false, message: 'No se pudo reactivar el ejemplar.' }
  }
}

export async function deleteBirdIfSafe(id: string): Promise<ActionResult> {
  const authCheck = await requireAdminSession()

  if (!authCheck.ok) {
    return { ok: false, message: authCheck.message }
  }

  try {
    const existing = await prisma.bird.findUnique({
      where: { id },
      select: {
        id: true,
        _count: {
          select: {
            fatheredOffspring: true,
            motheredOffspring: true,
          },
        },
      },
    })

    if (!existing) {
      return { ok: false, message: 'Ejemplar no encontrado.' }
    }

    const totalOffspring = existing._count.fatheredOffspring + existing._count.motheredOffspring

    if (totalOffspring > 0) {
      return {
        ok: false,
        message:
          'Este ejemplar tiene descendencia registrada y no puede eliminarse. Usa "Desincorporar" para conservar su genealogía.',
      }
    }

    await prisma.bird.delete({ where: { id } })
    revalidateAllBirdRoutes(id)

    return { ok: true, message: 'Registro eliminado definitivamente.' }
  } catch (error) {
    console.error('❌ Error eliminando ejemplar:', error)

    return { ok: false, message: 'No se pudo eliminar el registro.' }
  }
}
