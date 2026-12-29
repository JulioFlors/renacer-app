'use client'

import type { BirdSex, PlumageType } from '@package/database/enums'
import type { BirdParentBrief, BirdSummary } from '@/interfaces'

import React, { useEffect, useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'

import { Button } from '../ui/button/Button'
import { FormField } from '../ui/form/FormField'
import { Input } from '../ui/input/Input'
import { Textarea } from '../ui/input/Textarea'
import { Modal } from '../ui/modal/Modal'

import { BirdPixelAvatar } from './BirdPixelAvatar'
import { ParentCombobox } from './ParentCombobox'
import { QuickParentModal } from './QuickParentModal'

import {
  birdFormSchema,
  createBird,
  getParentOptions,
  updateBird,
  type BirdFormInput,
} from '@/actions'
import { PLUMAGE_OPTIONS, PLUMAGE_SHORT_LABELS, SEX_LABELS } from '@/config'
import { useToast } from '@/hooks'
import { toDateInputValue } from '@/lib'
import { useFormDraftStore } from '@/store'

interface BirdFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (bird: BirdSummary) => void
  initialBird?: BirdSummary | null
}

type ModalPhase = 'bird' | 'switching-to-quick' | 'quick-parent' | 'switching-to-bird'

const MODAL_SWITCH_DELAY_MS = 260
const VALID_PLUMAGES = new Set<string>(PLUMAGE_OPTIONS.map((option) => option.value))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getDefaultValues(bird?: BirdSummary | null): BirdFormInput {
  return {
    lockNumber: bird?.lockNumber ?? '',
    plateNumber: bird?.plateNumber ?? '',
    markNumber: bird?.markNumber ?? '',
    sex: bird?.sex ?? 'MALE',
    name: bird?.name ?? '',
    plumage: bird?.plumage ?? 'ZAMBO_COLORADO',
    plumageDetail: bird?.plumageDetail ?? '',
    bloodline: bird?.bloodline ?? '',
    weightGrams:
      bird?.weightGrams !== null && bird?.weightGrams !== undefined ? String(bird.weightGrams) : '',
    recordDate: toDateInputValue(bird?.recordDate ?? null),
    notes: bird?.notes ?? '',
    fatherId: bird?.fatherId ?? '',
    motherId: bird?.motherId ?? '',
  }
}

function getInitialBirdValues(bird: BirdSummary | null, savedDraft: unknown): BirdFormInput {
  const defaults = getDefaultValues(bird)

  if (!isRecord(savedDraft)) return defaults

  return {
    ...defaults,
    lockNumber:
      typeof savedDraft.lockNumber === 'string' ? savedDraft.lockNumber : defaults.lockNumber,
    plateNumber:
      typeof savedDraft.plateNumber === 'string' ? savedDraft.plateNumber : defaults.plateNumber,
    markNumber:
      typeof savedDraft.markNumber === 'string' ? savedDraft.markNumber : defaults.markNumber,
    sex: savedDraft.sex === 'MALE' || savedDraft.sex === 'FEMALE' ? savedDraft.sex : defaults.sex,
    name: typeof savedDraft.name === 'string' ? savedDraft.name : defaults.name,
    plumage:
      typeof savedDraft.plumage === 'string' && VALID_PLUMAGES.has(savedDraft.plumage)
        ? (savedDraft.plumage as PlumageType)
        : defaults.plumage,
    plumageDetail:
      typeof savedDraft.plumageDetail === 'string'
        ? savedDraft.plumageDetail
        : defaults.plumageDetail,
    bloodline: typeof savedDraft.bloodline === 'string' ? savedDraft.bloodline : defaults.bloodline,
    weightGrams:
      typeof savedDraft.weightGrams === 'string' ? savedDraft.weightGrams : defaults.weightGrams,
    recordDate:
      typeof savedDraft.recordDate === 'string' ? savedDraft.recordDate : defaults.recordDate,
    notes: typeof savedDraft.notes === 'string' ? savedDraft.notes : defaults.notes,
    fatherId: typeof savedDraft.fatherId === 'string' ? savedDraft.fatherId : defaults.fatherId,
    motherId: typeof savedDraft.motherId === 'string' ? savedDraft.motherId : defaults.motherId,
  }
}

function mergeParentOptions(
  incoming: BirdParentBrief[],
  extras: BirdParentBrief[],
): BirdParentBrief[] {
  if (extras.length === 0) return incoming

  const seenIds = new Set(incoming.map((item) => item.id))
  const missingExtras = extras.filter((item) => !seenIds.has(item.id))

  return missingExtras.length > 0 ? [...missingExtras, ...incoming] : incoming
}

interface BirdFormBodyProps {
  initialBird: BirdSummary | null
  draftKey: string
  initialExtraFathers: BirdParentBrief[]
  initialExtraMothers: BirdParentBrief[]
  onClose: () => void
  onSuccess: (bird: BirdSummary) => void
  onSubmittingChange: (submitting: boolean) => void
  onRequestQuickCreate: (sex: BirdSex, currentValues: BirdFormInput) => void
}

function BirdFormBody({
  initialBird,
  draftKey,
  initialExtraFathers,
  initialExtraMothers,
  onClose,
  onSuccess,
  onSubmittingChange,
  onRequestQuickCreate,
}: BirdFormBodyProps) {
  const isEditing = Boolean(initialBird)
  const { success, error: toastError } = useToast()
  const hasDraft = useFormDraftStore((state) => Boolean(state.drafts[draftKey]))

  const [fatherOptions, setFatherOptions] = useState<BirdParentBrief[]>(() => initialExtraFathers)
  const [motherOptions, setMotherOptions] = useState<BirdParentBrief[]>(() => initialExtraMothers)
  const [isLoadingParents, setIsLoadingParents] = useState(true)
  const [serverError, setServerError] = useState<string | null>(null)
  const skipNextDraftWriteRef = useRef(false)
  const extraFathersRef = useRef(initialExtraFathers)
  const extraMothersRef = useRef(initialExtraMothers)

  useEffect(() => {
    extraFathersRef.current = initialExtraFathers
    extraMothersRef.current = initialExtraMothers
  }, [initialExtraFathers, initialExtraMothers])

  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    reset,
    watch,
    formState: { errors },
  } = useForm<BirdFormInput>({
    resolver: zodResolver(birdFormSchema),
    defaultValues: getInitialBirdValues(
      initialBird,
      useFormDraftStore.getState().getDraft(draftKey),
    ),
  })

  const watchedSex = useWatch({ control, name: 'sex' }) as BirdSex
  const watchedPlumage = useWatch({ control, name: 'plumage' }) as PlumageType

  useEffect(() => {
    const subscription = watch((values) => {
      if (skipNextDraftWriteRef.current) {
        skipNextDraftWriteRef.current = false

        return
      }

      useFormDraftStore.getState().setDraft(draftKey, values)
    })

    return () => subscription.unsubscribe()
  }, [watch, draftKey])

  useEffect(() => {
    let active = true

    Promise.all([
      getParentOptions('MALE', initialBird?.id),
      getParentOptions('FEMALE', initialBird?.id),
    ])
      .then(([fathersRes, mothersRes]) => {
        if (!active) return
        if (fathersRes.ok && fathersRes.data) {
          setFatherOptions(mergeParentOptions(fathersRes.data, extraFathersRef.current))
        }
        if (mothersRes.ok && mothersRes.data) {
          setMotherOptions(mergeParentOptions(mothersRes.data, extraMothersRef.current))
        }
      })
      .finally(() => {
        if (active) setIsLoadingParents(false)
      })

    return () => {
      active = false
    }
  }, [initialBird?.id])

  const handleDiscardDraft = () => {
    skipNextDraftWriteRef.current = true
    useFormDraftStore.getState().clearDraft(draftKey)
    reset(getDefaultValues(initialBird))
    setServerError(null)
  }

  const handleQuickCreateRequest = (sex: BirdSex) => {
    const snapshot = getValues()

    useFormDraftStore.getState().setDraft(draftKey, snapshot)
    onRequestQuickCreate(sex, snapshot)
  }

  const onSubmit = async (values: BirdFormInput) => {
    setServerError(null)
    onSubmittingChange(true)

    try {
      const result = initialBird
        ? await updateBird(initialBird.id, values)
        : await createBird(values)

      if (!result.ok || !result.data) {
        if (result.fieldErrors) {
          for (const [key, message] of Object.entries(result.fieldErrors)) {
            setError(key as keyof BirdFormInput, { type: 'server', message })
          }
        }

        const msg = result.message || 'No se pudo guardar el ejemplar.'

        setServerError(msg)
        toastError(msg)

        return
      }

      skipNextDraftWriteRef.current = true
      useFormDraftStore.getState().clearDraft(draftKey)
      success(result.message || (isEditing ? 'Ficha actualizada.' : 'Ejemplar registrado.'))
      onSuccess(result.data)
      onClose()
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-5 text-left"
      id="bird-form"
      onSubmit={handleSubmit(onSubmit)}
    >
      {hasDraft && (
        <div className="bg-action/8 border-action/25 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs">
          <span className="text-secondary">Borrador guardado automáticamente.</span>
          <button
            className="focus-field-inset text-action hover:text-action-hover shrink-0 cursor-pointer rounded px-1 py-0.5 font-semibold transition-colors"
            type="button"
            onClick={handleDiscardDraft}
          >
            Descartar borrador
          </button>
        </div>
      )}

      {/* Vista previa en vivo del avatar pixel art */}
      <div className="bg-canvas border-input-outline/70 flex items-center gap-4 rounded-xl border p-3.5">
        <BirdPixelAvatar
          plumage={watchedPlumage}
          sex={watchedSex}
          size="lg"
          status={initialBird?.status ?? 'ACTIVE'}
        />
        <div className="min-w-0 flex-1">
          <p className="text-primary text-sm font-bold">
            {SEX_LABELS[watchedSex]} · {PLUMAGE_SHORT_LABELS[watchedPlumage]}
          </p>
          <p className="text-secondary mt-0.5 text-xs leading-relaxed">
            {PLUMAGE_OPTIONS.find((option) => option.value === watchedPlumage)?.description ??
              'El avatar pixel art se actualiza automáticamente según el género y el plumaje.'}
          </p>
        </div>
      </div>

      {/* Sección 1: Identificadores (1 input por fila) */}
      <section className="flex flex-col gap-4">
        <h3 className="text-primary text-xs font-bold tracking-wider uppercase">
          Identificadores externos
        </h3>

        <FormField error={errors.lockNumber?.message} htmlFor="bird-lock" label="Nro candado">
          <Input
            error={errors.lockNumber?.message}
            id="bird-lock"
            placeholder="Ej. R-0045"
            {...register('lockNumber')}
          />
        </FormField>

        <FormField error={errors.plateNumber?.message} htmlFor="bird-plate" label="Nro placa">
          <Input
            error={errors.plateNumber?.message}
            id="bird-plate"
            placeholder="Ej. P-204"
            {...register('plateNumber')}
          />
        </FormField>

        <FormField error={errors.markNumber?.message} htmlFor="bird-mark" label="Nro marcaje">
          <Input
            error={errors.markNumber?.message}
            id="bird-mark"
            placeholder="Ej. M-088"
            {...register('markNumber')}
          />
        </FormField>
      </section>

      {/* Sección 2: Características (1 input por fila, sin asteriscos) */}
      <section className="flex flex-col gap-4">
        <h3 className="text-primary text-xs font-bold tracking-wider uppercase">
          Características del ejemplar
        </h3>

        <FormField error={errors.sex?.message} htmlFor="bird-sex-male" label="Sexo">
          <Controller
            control={control}
            name="sex"
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-2">
                {(['MALE', 'FEMALE'] as const).map((sexVal) => {
                  const active = field.value === sexVal

                  return (
                    <button
                      key={sexVal}
                      aria-pressed={active}
                      className={clsx(
                        'focus-field-inset bg-input min-h-10 cursor-pointer rounded border px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:z-10',
                        active
                          ? 'bg-action/10 text-action border-action'
                          : 'text-secondary border-input-outline hover:text-primary',
                      )}
                      id={sexVal === 'MALE' ? 'bird-sex-male' : 'bird-sex-female'}
                      type="button"
                      onClick={() => field.onChange(sexVal)}
                    >
                      {SEX_LABELS[sexVal]}
                    </button>
                  )
                })}
              </div>
            )}
          />
        </FormField>

        <FormField error={errors.recordDate?.message} htmlFor="bird-date" label="Fecha">
          <Input
            className="cursor-pointer dark:scheme-dark"
            error={errors.recordDate?.message}
            id="bird-date"
            type="date"
            {...register('recordDate')}
          />
        </FormField>

        <FormField error={errors.plumage?.message} htmlFor="bird-plumage" label="Color / Plumaje">
          <Controller
            control={control}
            name="plumage"
            render={({ field }) => (
              <div className="tds-sm:grid-cols-4 grid grid-cols-2 gap-2" id="bird-plumage">
                {PLUMAGE_OPTIONS.map((option) => {
                  const active = field.value === option.value

                  return (
                    <button
                      key={option.value}
                      aria-pressed={active}
                      className={clsx(
                        'focus-field-inset flex cursor-pointer flex-col items-center gap-1.5 rounded border p-2 text-center transition-colors duration-200 focus-visible:z-10',
                        active
                          ? 'bg-action/10 border-action'
                          : 'bg-input border-input-outline hover:bg-hover-overlay',
                      )}
                      type="button"
                      onClick={() => field.onChange(option.value)}
                    >
                      <BirdPixelAvatar
                        plumage={option.value}
                        sex={watchedSex}
                        showDecommissionedDot={false}
                        size="xs"
                      />
                      <span
                        className={clsx(
                          'text-[11px] leading-tight font-semibold',
                          active ? 'text-action' : 'text-primary',
                        )}
                      >
                        {option.shortLabel}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          />
        </FormField>

        <FormField error={errors.name?.message} htmlFor="bird-name" label="Nombre / Apodo">
          <Input id="bird-name" placeholder="Ej. Centella (opcional)" {...register('name')} />
        </FormField>

        <FormField error={errors.bloodline?.message} htmlFor="bird-bloodline" label="Línea / Raza">
          <Input
            id="bird-bloodline"
            placeholder="Ej. Asil × Navajero (opcional)"
            {...register('bloodline')}
          />
        </FormField>

        <FormField
          error={errors.plumageDetail?.message}
          htmlFor="bird-plumage-detail"
          label="Detalle de pluma"
        >
          <Input
            id="bird-plumage-detail"
            placeholder="Ej. Retinto patas blancas (opcional)"
            {...register('plumageDetail')}
          />
        </FormField>

        <FormField error={errors.weightGrams?.message} htmlFor="bird-weight" label="Peso (gramos)">
          <Input
            error={errors.weightGrams?.message}
            id="bird-weight"
            inputMode="decimal"
            placeholder="Ej. 1850 (opcional)"
            {...register('weightGrams')}
          />
        </FormField>
      </section>

      {/* Sección 3: Genealogía (1 input por fila) */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-primary text-xs font-bold tracking-wider uppercase">
            Genealogía (opcional)
          </h3>
          {isLoadingParents && (
            <span className="text-secondary text-[11px]">Cargando progenitores...</span>
          )}
        </div>

        <Controller
          control={control}
          name="fatherId"
          render={({ field }) => (
            <ParentCombobox
              disabled={isLoadingParents}
              error={errors.fatherId?.message}
              id="bird-father"
              label="Nro padre"
              options={fatherOptions}
              sex="MALE"
              value={field.value || ''}
              onChange={field.onChange}
              onRequestQuickCreate={handleQuickCreateRequest}
            />
          )}
        />

        <Controller
          control={control}
          name="motherId"
          render={({ field }) => (
            <ParentCombobox
              disabled={isLoadingParents}
              error={errors.motherId?.message}
              id="bird-mother"
              label="Nro madre"
              options={motherOptions}
              sex="FEMALE"
              value={field.value || ''}
              onChange={field.onChange}
              onRequestQuickCreate={handleQuickCreateRequest}
            />
          )}
        />
      </section>

      {/* Sección 4: Observación */}
      <FormField error={errors.notes?.message} htmlFor="bird-notes" label="Observación">
        <Textarea
          className="min-h-24"
          id="bird-notes"
          placeholder="Notas de cría, características, origen, comportamiento..."
          {...register('notes')}
        />
      </FormField>

      {serverError && (
        <p
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400"
          role="alert"
        >
          {serverError}
        </p>
      )}
    </form>
  )
}

export function BirdFormModal({
  isOpen,
  onClose,
  onSuccess,
  initialBird = null,
}: BirdFormModalProps) {
  const isEditing = Boolean(initialBird)
  const draftKey = initialBird ? `bird-edit-draft-${initialBird.id}` : 'bird-new-draft'

  const [phase, setPhase] = useState<ModalPhase>('bird')
  const [quickParentSex, setQuickParentSex] = useState<BirdSex | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [extraFathers, setExtraFathers] = useState<BirdParentBrief[]>([])
  const [extraMothers, setExtraMothers] = useState<BirdParentBrief[]>([])
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTransitionTimer = () => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current)
      transitionTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => clearTransitionTimer()
  }, [])

  const handleRequestQuickCreate = (sex: BirdSex, currentValues: BirdFormInput) => {
    useFormDraftStore.getState().setDraft(draftKey, currentValues)
    clearTransitionTimer()
    setQuickParentSex(sex)
    setPhase('switching-to-quick')
    transitionTimerRef.current = setTimeout(() => {
      setPhase('quick-parent')
      transitionTimerRef.current = null
    }, MODAL_SWITCH_DELAY_MS)
  }

  const handleReturnToBirdModal = () => {
    clearTransitionTimer()
    setPhase('switching-to-bird')
    transitionTimerRef.current = setTimeout(() => {
      setQuickParentSex(null)
      setPhase('bird')
      transitionTimerRef.current = null
    }, MODAL_SWITCH_DELAY_MS)
  }

  const handleQuickParentSuccess = (created: BirdParentBrief) => {
    if (created.sex === 'MALE') {
      setExtraFathers((prev) =>
        prev.some((item) => item.id === created.id) ? prev : [created, ...prev],
      )
    } else {
      setExtraMothers((prev) =>
        prev.some((item) => item.id === created.id) ? prev : [created, ...prev],
      )
    }

    const currentDraft = getInitialBirdValues(
      initialBird,
      useFormDraftStore.getState().getDraft(draftKey),
    )

    useFormDraftStore.getState().setDraft(draftKey, {
      ...currentDraft,
      ...(created.sex === 'MALE' ? { fatherId: created.id } : { motherId: created.id }),
    })

    handleReturnToBirdModal()
  }

  const handleCloseBirdModal = () => {
    clearTransitionTimer()
    setPhase('bird')
    setQuickParentSex(null)
    onClose()
  }

  const isBirdModalOpen = isOpen && phase === 'bird'
  const isQuickModalOpen = isOpen && phase === 'quick-parent' && quickParentSex !== null

  return (
    <>
      <Modal
        footer={
          <>
            <Button disabled={isSubmitting} variant="ghost" onClick={handleCloseBirdModal}>
              Cancelar
            </Button>
            <Button form="bird-form" isLoading={isSubmitting} type="submit" variant="primary">
              {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Registrar ejemplar'}
            </Button>
          </>
        }
        isOpen={isBirdModalOpen}
        size="lg"
        subtitle="Completa al menos un identificador (candado, placa o marcaje)."
        title={isEditing ? 'Editar ejemplar' : 'Registrar ejemplar'}
        onClose={handleCloseBirdModal}
      >
        {isBirdModalOpen && (
          <BirdFormBody
            key={draftKey}
            draftKey={draftKey}
            initialBird={initialBird}
            initialExtraFathers={extraFathers}
            initialExtraMothers={extraMothers}
            onClose={handleCloseBirdModal}
            onRequestQuickCreate={handleRequestQuickCreate}
            onSubmittingChange={setIsSubmitting}
            onSuccess={onSuccess}
          />
        )}
      </Modal>

      <QuickParentModal
        isOpen={isQuickModalOpen}
        sex={quickParentSex ?? 'MALE'}
        onClose={handleReturnToBirdModal}
        onSuccess={handleQuickParentSuccess}
      />
    </>
  )
}
