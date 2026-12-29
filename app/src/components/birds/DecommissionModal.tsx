'use client'

import type { DecommissionReason } from '@package/database/enums'
import type { BirdSummary } from '@/interfaces'

import React, { useState } from 'react'

import { Button } from '../ui/button/Button'
import { FormField } from '../ui/form/FormField'
import { Input } from '../ui/input/Input'
import { Textarea } from '../ui/input/Textarea'
import { Modal } from '../ui/modal/Modal'
import { SelectDropdown } from '../ui/select/SelectDropdown'

import { BirdPixelAvatar } from './BirdPixelAvatar'

import { decommissionBird } from '@/actions'
import { DECOMMISSION_REASON_OPTIONS } from '@/config'
import { useToast } from '@/hooks'
import { getBirdDisplayTitle, toDateInputValue } from '@/lib'
import { useFormDraftStore } from '@/store'

interface DecommissionModalProps {
  bird: BirdSummary | null
  isOpen: boolean
  onClose: () => void
  onSuccess: (updated: BirdSummary) => void
}

interface DecommissionDraft {
  reason: DecommissionReason
  decommissionedAt: string
  notes: string
}

const VALID_REASONS = new Set<string>(DECOMMISSION_REASON_OPTIONS.map((item) => item.value))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getDefaultDecommissionDraft(): DecommissionDraft {
  return {
    reason: 'DIED_IN_FIGHT',
    decommissionedAt: toDateInputValue(),
    notes: '',
  }
}

function getInitialDecommissionDraft(saved: unknown): DecommissionDraft {
  const defaults = getDefaultDecommissionDraft()

  if (!isRecord(saved)) return defaults

  return {
    reason:
      typeof saved.reason === 'string' && VALID_REASONS.has(saved.reason)
        ? (saved.reason as DecommissionReason)
        : defaults.reason,
    decommissionedAt:
      typeof saved.decommissionedAt === 'string'
        ? saved.decommissionedAt
        : defaults.decommissionedAt,
    notes: typeof saved.notes === 'string' ? saved.notes : defaults.notes,
  }
}

interface DecommissionFormBodyProps {
  bird: BirdSummary
  draftKey: string
  onClose: () => void
  onSuccess: (updated: BirdSummary) => void
  onSubmittingChange: (submitting: boolean) => void
}

function DecommissionFormBody({
  bird,
  draftKey,
  onClose,
  onSuccess,
  onSubmittingChange,
}: DecommissionFormBodyProps) {
  const { success, error: toastError } = useToast()
  const hasDraft = useFormDraftStore((state) => Boolean(state.drafts[draftKey]))

  const [draft, setDraft] = useState<DecommissionDraft>(() =>
    getInitialDecommissionDraft(useFormDraftStore.getState().getDraft(draftKey)),
  )
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const updateDraft = (patch: Partial<DecommissionDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch }

      useFormDraftStore.getState().setDraft(draftKey, next)

      return next
    })
  }

  const handleDiscardDraft = () => {
    useFormDraftStore.getState().clearDraft(draftKey)
    setDraft(getDefaultDecommissionDraft())
    setErrorMsg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    onSubmittingChange(true)

    try {
      const res = await decommissionBird({
        id: bird.id,
        reason: draft.reason,
        decommissionedAt: draft.decommissionedAt,
        notes: draft.notes,
      })

      if (!res.ok || !res.data) {
        const msg = res.message || 'No se pudo desincorporar el ejemplar.'

        setErrorMsg(msg)
        toastError(msg)

        return
      }

      useFormDraftStore.getState().clearDraft(draftKey)
      success(res.message || 'Ejemplar desincorporado correctamente.')
      onSuccess(res.data)
      onClose()
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
    <form className="flex flex-col gap-4 text-left" id="decommission-form" onSubmit={handleSubmit}>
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

      <div className="bg-canvas border-input-outline/70 flex items-center gap-3 rounded-xl border p-3">
        <BirdPixelAvatar plumage={bird.plumage} sex={bird.sex} size="md" status={bird.status} />
        <div className="min-w-0 text-xs">
          <p className="text-primary truncate font-bold">{getBirdDisplayTitle(bird)}</p>
          <p className="text-secondary mt-0.5 leading-relaxed">
            El registro <strong>no se elimina</strong>. Permanecerá en el archivo histórico y
            seguirá visible en la genealogía de sus hijos y hermanos.
          </p>
        </div>
      </div>

      <FormField htmlFor="decom-reason" label="Motivo de desincorporación">
        <SelectDropdown
          id="decom-reason"
          options={DECOMMISSION_REASON_OPTIONS.map((item) => ({
            label: item.label,
            value: item.value,
          }))}
          value={draft.reason}
          onChange={(val) => updateDraft({ reason: val as DecommissionReason })}
        />
      </FormField>

      <FormField htmlFor="decom-date" label="Fecha de desincorporación">
        <Input
          className="cursor-pointer dark:scheme-dark"
          id="decom-date"
          type="date"
          value={draft.decommissionedAt}
          onChange={(e) => updateDraft({ decommissionedAt: e.target.value })}
        />
      </FormField>

      <FormField
        error={errorMsg || undefined}
        htmlFor="decom-notes"
        label="Observación / Circunstancias"
      >
        <Textarea
          className="min-h-24"
          error={Boolean(errorMsg)}
          id="decom-notes"
          placeholder="Ej. Detalla qué ocurrió, síntomas, pelea, comprador o motivo exacto..."
          value={draft.notes}
          onChange={(e) => updateDraft({ notes: e.target.value })}
        />
      </FormField>
    </form>
  )
}

export function DecommissionModal({ bird, isOpen, onClose, onSuccess }: DecommissionModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const draftKey = bird ? `decommission-draft-${bird.id}` : null
  const savedDraft = useFormDraftStore((state) => (draftKey ? state.drafts[draftKey] : undefined))
  const canSubmit = getInitialDecommissionDraft(savedDraft).notes.trim().length >= 3

  return (
    <Modal
      footer={
        <>
          <Button disabled={isSubmitting} variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            disabled={!canSubmit}
            form="decommission-form"
            isLoading={isSubmitting}
            type="submit"
            variant="destructive"
          >
            {isSubmitting ? 'Registrando...' : 'Desincorporar ejemplar'}
          </Button>
        </>
      }
      isOpen={isOpen && Boolean(bird)}
      size="md"
      subtitle={bird ? getBirdDisplayTitle(bird) : undefined}
      title="Desincorporar ejemplar"
      onClose={onClose}
    >
      {isOpen && bird && draftKey && (
        <DecommissionFormBody
          key={draftKey}
          bird={bird}
          draftKey={draftKey}
          onClose={onClose}
          onSubmittingChange={setIsSubmitting}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  )
}
