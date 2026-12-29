'use client'

import type { BirdSex, BirdStatus, DecommissionReason, PlumageType } from '@package/database/enums'
import type { BirdParentBrief } from '@/interfaces'

import React, { useState } from 'react'

import { Button } from '../ui/button/Button'
import { FormField } from '../ui/form/FormField'
import { Input } from '../ui/input/Input'
import { Textarea } from '../ui/input/Textarea'
import { Modal } from '../ui/modal/Modal'
import { SelectDropdown } from '../ui/select/SelectDropdown'

import { BirdPixelAvatar } from './BirdPixelAvatar'

import { createBird } from '@/actions'
import { DECOMMISSION_REASON_OPTIONS, PLUMAGE_OPTIONS, PLUMAGE_SHORT_LABELS } from '@/config'
import { useToast } from '@/hooks'
import { toDateInputValue } from '@/lib'
import { useFormDraftStore } from '@/store'

export interface QuickParentModalProps {
  isOpen: boolean
  sex: BirdSex
  onClose: () => void
  onSuccess: (bird: BirdParentBrief) => void
}

interface QuickParentDraft {
  lockNumber: string
  plateNumber: string
  markNumber: string
  name: string
  bloodline: string
  plumage: PlumageType
  recordDate: string
  status: BirdStatus
  reason: DecommissionReason
  notes: string
}

const VALID_PLUMAGES = new Set<string>(PLUMAGE_OPTIONS.map((option) => option.value))
const VALID_REASONS = new Set<string>(DECOMMISSION_REASON_OPTIONS.map((option) => option.value))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getDefaultQuickDraft(): QuickParentDraft {
  return {
    lockNumber: '',
    plateNumber: '',
    markNumber: '',
    name: '',
    bloodline: '',
    plumage: 'ZAMBO_COLORADO',
    recordDate: toDateInputValue(),
    status: 'ACTIVE',
    reason: 'DIED_NATURAL',
    notes: '',
  }
}

function getInitialQuickDraft(draftKey: string): QuickParentDraft {
  const defaults = getDefaultQuickDraft()
  const saved = useFormDraftStore.getState().getDraft(draftKey)

  if (!isRecord(saved)) return defaults

  return {
    lockNumber: typeof saved.lockNumber === 'string' ? saved.lockNumber : defaults.lockNumber,
    plateNumber: typeof saved.plateNumber === 'string' ? saved.plateNumber : defaults.plateNumber,
    markNumber: typeof saved.markNumber === 'string' ? saved.markNumber : defaults.markNumber,
    name: typeof saved.name === 'string' ? saved.name : defaults.name,
    bloodline: typeof saved.bloodline === 'string' ? saved.bloodline : defaults.bloodline,
    plumage:
      typeof saved.plumage === 'string' && VALID_PLUMAGES.has(saved.plumage)
        ? (saved.plumage as PlumageType)
        : defaults.plumage,
    recordDate: typeof saved.recordDate === 'string' ? saved.recordDate : defaults.recordDate,
    status:
      saved.status === 'ACTIVE' || saved.status === 'DECOMMISSIONED'
        ? saved.status
        : defaults.status,
    reason:
      typeof saved.reason === 'string' && VALID_REASONS.has(saved.reason)
        ? (saved.reason as DecommissionReason)
        : defaults.reason,
    notes: typeof saved.notes === 'string' ? saved.notes : defaults.notes,
  }
}

interface QuickParentFormBodyProps {
  sex: BirdSex
  draftKey: string
  onSuccess: (bird: BirdParentBrief) => void
  onSubmittingChange: (submitting: boolean) => void
}

function QuickParentFormBody({
  sex,
  draftKey,
  onSuccess,
  onSubmittingChange,
}: QuickParentFormBodyProps) {
  const { success, error: toastError } = useToast()
  const hasDraft = useFormDraftStore((state) => Boolean(state.drafts[draftKey]))

  const [draft, setDraft] = useState<QuickParentDraft>(() => getInitialQuickDraft(draftKey))
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const roleLabel = sex === 'MALE' ? 'Padre' : 'Madre'
  const fieldPrefix = sex === 'MALE' ? 'quick-father' : 'quick-mother'

  const updateField = <K extends keyof QuickParentDraft>(field: K, value: QuickParentDraft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [field]: value }

      useFormDraftStore.getState().setDraft(draftKey, next)

      return next
    })
  }

  const handleClearDraft = () => {
    useFormDraftStore.getState().clearDraft(draftKey)
    setDraft(getDefaultQuickDraft())
    setErrorMsg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    onSubmittingChange(true)

    try {
      const res = await createBird({
        lockNumber: draft.lockNumber,
        plateNumber: draft.plateNumber,
        markNumber: draft.markNumber,
        sex,
        name: draft.name,
        bloodline: draft.bloodline,
        plumage: draft.plumage,
        plumageDetail: '',
        weightGrams: '',
        recordDate: draft.recordDate,
        notes: draft.status === 'ACTIVE' ? '' : draft.notes,
        fatherId: '',
        motherId: '',
        initialStatus: draft.status,
        initialDecommissionReason: draft.status === 'DECOMMISSIONED' ? draft.reason : undefined,
        initialDecommissionNotes: draft.status === 'DECOMMISSIONED' ? draft.notes : '',
      })

      if (!res.ok || !res.data) {
        const msg = res.message || 'No se pudo crear el progenitor.'

        setErrorMsg(msg)
        toastError(msg)

        return
      }

      const brief: BirdParentBrief = {
        id: res.data.id,
        lockNumber: res.data.lockNumber,
        plateNumber: res.data.plateNumber,
        markNumber: res.data.markNumber,
        name: res.data.name,
        sex: res.data.sex,
        plumage: res.data.plumage,
        bloodline: res.data.bloodline,
        status: res.data.status,
      }

      useFormDraftStore.getState().clearDraft(draftKey)
      success(`${roleLabel} registrado y seleccionado.`)
      onSuccess(brief)
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
    <form className="flex flex-col gap-4 text-left" id="quick-parent-form" onSubmit={handleSubmit}>
      {hasDraft && (
        <div className="bg-action/8 border-action/25 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs">
          <span className="text-secondary">Borrador guardado automáticamente.</span>
          <button
            className="focus-field-inset text-action hover:text-action-hover shrink-0 cursor-pointer rounded px-1 py-0.5 font-semibold transition-colors"
            type="button"
            onClick={handleClearDraft}
          >
            Limpiar borrador
          </button>
        </div>
      )}

      <div className="bg-canvas border-input-outline/70 flex items-center gap-3 rounded-xl border p-3">
        <BirdPixelAvatar plumage={draft.plumage} sex={sex} size="md" status={draft.status} />
        <div className="text-xs">
          <p className="text-primary font-semibold">
            {roleLabel} · {PLUMAGE_SHORT_LABELS[draft.plumage]}
          </p>
          <p className="text-secondary mt-0.5">
            Ingresa al menos un identificador (candado, placa o marcaje).
          </p>
        </div>
      </div>

      <FormField htmlFor={`${fieldPrefix}-lock`} label="Nro candado">
        <Input
          id={`${fieldPrefix}-lock`}
          placeholder="Ej. R-0045"
          value={draft.lockNumber}
          onChange={(e) => updateField('lockNumber', e.target.value)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-plate`} label="Nro placa">
        <Input
          id={`${fieldPrefix}-plate`}
          placeholder="Ej. P-204"
          value={draft.plateNumber}
          onChange={(e) => updateField('plateNumber', e.target.value)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-mark`} label="Nro marcaje">
        <Input
          id={`${fieldPrefix}-mark`}
          placeholder="Ej. M-088"
          value={draft.markNumber}
          onChange={(e) => updateField('markNumber', e.target.value)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-name`} label="Nombre / Apodo">
        <Input
          id={`${fieldPrefix}-name`}
          placeholder="Opcional"
          value={draft.name}
          onChange={(e) => updateField('name', e.target.value)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-line`} label="Línea / Raza">
        <Input
          id={`${fieldPrefix}-line`}
          placeholder="Opcional"
          value={draft.bloodline}
          onChange={(e) => updateField('bloodline', e.target.value)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-plumage`} label="Plumaje">
        <SelectDropdown
          id={`${fieldPrefix}-plumage`}
          options={PLUMAGE_OPTIONS.map((p) => ({
            label: p.shortLabel,
            value: p.value,
            color: p.swatch,
          }))}
          value={draft.plumage}
          onChange={(val) => updateField('plumage', val as PlumageType)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-date`} label="Fecha">
        <Input
          className="cursor-pointer dark:scheme-dark"
          id={`${fieldPrefix}-date`}
          type="date"
          value={draft.recordDate}
          onChange={(e) => updateField('recordDate', e.target.value)}
        />
      </FormField>

      <FormField htmlFor={`${fieldPrefix}-status`} label="Estatus inicial">
        <SelectDropdown
          id={`${fieldPrefix}-status`}
          options={[
            { label: 'Activo', value: 'ACTIVE' },
            { label: 'Desincorporado (histórico)', value: 'DECOMMISSIONED' },
          ]}
          value={draft.status}
          onChange={(val) => updateField('status', val as BirdStatus)}
        />
      </FormField>

      {draft.status === 'DECOMMISSIONED' && (
        <>
          <FormField htmlFor={`${fieldPrefix}-reason`} label="Motivo de desincorporación">
            <SelectDropdown
              id={`${fieldPrefix}-reason`}
              options={DECOMMISSION_REASON_OPTIONS.map((r) => ({
                label: r.label,
                value: r.value,
              }))}
              value={draft.reason}
              onChange={(val) => updateField('reason', val as DecommissionReason)}
            />
          </FormField>
          <FormField htmlFor={`${fieldPrefix}-notes`} label="Observación de desincorporación">
            <Textarea
              className="min-h-20"
              id={`${fieldPrefix}-notes`}
              placeholder="Describe brevemente las circunstancias..."
              value={draft.notes}
              onChange={(e) => updateField('notes', e.target.value)}
            />
          </FormField>
        </>
      )}

      {errorMsg && (
        <p
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400"
          role="alert"
        >
          {errorMsg}
        </p>
      )}
    </form>
  )
}

export function QuickParentModal({ isOpen, sex, onClose, onSuccess }: QuickParentModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const noun = sex === 'MALE' ? 'padre' : 'madre'
  const roleLabel = sex === 'MALE' ? 'Padre' : 'Madre'
  const draftKey = `quick-parent-draft-${sex}`

  return (
    <Modal
      footer={
        <>
          <Button disabled={isSubmitting} variant="ghost" onClick={onClose}>
            Volver
          </Button>
          <Button form="quick-parent-form" isLoading={isSubmitting} type="submit" variant="primary">
            {isSubmitting ? 'Guardando...' : `Guardar ${noun}`}
          </Button>
        </>
      }
      isOpen={isOpen}
      size="md"
      subtitle={`Se registrará como ${sex === 'MALE' ? 'Macho' : 'Hembra'} y volverás al formulario anterior con este ${noun} seleccionado.`}
      title={`Crear ${roleLabel} rápido`}
      onClose={onClose}
    >
      {isOpen && (
        <QuickParentFormBody
          key={sex}
          draftKey={draftKey}
          sex={sex}
          onSubmittingChange={setIsSubmitting}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  )
}
