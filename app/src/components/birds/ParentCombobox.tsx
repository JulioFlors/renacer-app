'use client'

import type { BirdSex } from '@package/database/enums'
import type { BirdParentBrief } from '@/interfaces'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { IoAddOutline, IoCloseOutline, IoSearchOutline } from 'react-icons/io5'
import clsx from 'clsx'

import { Button } from '../ui/button/Button'

import { BirdPixelAvatar } from './BirdPixelAvatar'

import { PLUMAGE_SHORT_LABELS } from '@/config'
import { getPrimaryCode } from '@/lib'

interface ParentComboboxProps {
  id: string
  sex: BirdSex
  label: string
  options: BirdParentBrief[]
  value: string
  onChange: (birdId: string) => void
  onRequestQuickCreate: (sex: BirdSex) => void
  error?: string
  disabled?: boolean
}

export function ParentCombobox({
  id,
  sex,
  label,
  options,
  value,
  onChange,
  onRequestQuickCreate,
  error,
  disabled = false,
}: ParentComboboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedBird = useMemo(
    () => options.find((opt) => opt.id === value) ?? null,
    [options, value],
  )

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase()

    if (!q) return options.slice(0, 40)

    return options
      .filter((opt) => {
        const hay = [opt.lockNumber, opt.plateNumber, opt.markNumber, opt.name, opt.bloodline]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return hay.includes(q)
      })
      .slice(0, 40)
  }, [options, search])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleOpenQuickCreate = () => {
    setIsOpen(false)
    onRequestQuickCreate(sex)
  }

  const noun = sex === 'MALE' ? 'padre' : 'madre'

  return (
    <div ref={containerRef} className={clsx('relative flex flex-col gap-1.5', isOpen && 'z-50')}>
      <div className="flex items-center justify-between gap-2">
        <label
          className="text-secondary w-fit cursor-pointer text-sm leading-5 font-semibold tracking-wide"
          htmlFor={id}
        >
          {label}
        </label>
        <button
          className="focus-field-inset text-action hover:text-action-hover inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-xs font-semibold transition-colors disabled:opacity-50"
          disabled={disabled}
          type="button"
          onClick={handleOpenQuickCreate}
        >
          <IoAddOutline className="h-3.5 w-3.5" />
          <span>Crear {noun} rápido</span>
        </button>
      </div>

      {/* Trigger unificado con Input/Textarea/SelectDropdown */}
      <div
        className={clsx(
          'bg-input flex min-h-10 w-full items-center gap-2 rounded px-3 py-1.5 outline-solid outline-1 -outline-offset-1 transition-[color,background-color,border-color] duration-200',
          isOpen ? 'outline-accessibility z-10' : 'outline-input-outline',
          'focus-within:outline-accessibility focus-within:z-10',
          error && 'outline-1! -outline-offset-1! outline-red-800/75! dark:outline-red-400/75!',
          disabled && 'opacity-60',
        )}
      >
        {selectedBird ? (
          <button
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left outline-none"
            disabled={disabled}
            id={id}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <BirdPixelAvatar
              plumage={selectedBird.plumage}
              sex={selectedBird.sex}
              size="xs"
              status={selectedBird.status}
            />
            <div className="min-w-0 flex-1">
              <p className="text-primary truncate text-sm font-semibold">
                {selectedBird.name ? `${selectedBird.name} · ` : ''}
                {getPrimaryCode(selectedBird).label} {getPrimaryCode(selectedBird).value}
              </p>
              <p className="text-secondary truncate text-[11px]">
                {PLUMAGE_SHORT_LABELS[selectedBird.plumage]}
                {selectedBird.bloodline ? ` · ${selectedBird.bloodline}` : ''}
                {selectedBird.status === 'DECOMMISSIONED' ? ' · Desincorporado' : ''}
              </p>
            </div>
          </button>
        ) : (
          <button
            className="text-secondary/75 flex flex-1 cursor-pointer items-center gap-2 py-1 text-left text-sm font-medium outline-none"
            disabled={disabled}
            id={id}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <IoSearchOutline className="h-4 w-4 shrink-0" />
            <span>Sin asignar (buscar {noun}...)</span>
          </button>
        )}

        {selectedBird && !disabled && (
          <button
            aria-label={`Quitar ${noun}`}
            className="focus-field-inset text-secondary hover:bg-hover-overlay hover:text-primary cursor-pointer rounded p-1 transition-colors"
            type="button"
            onClick={() => onChange('')}
          >
            <IoCloseOutline className="h-4 w-4" />
          </button>
        )}
      </div>

      {error && (
        <span
          className="mt-0.5 text-[11px] font-medium tracking-wide text-red-800/75 dark:text-red-400/75"
          role="alert"
        >
          {error}
        </span>
      )}

      {/* Menú buscable local (sin portal) */}
      {isOpen && (
        <div className="bg-surface border-input-outline absolute top-full right-0 left-0 z-50 mt-1.5 transform-gpu overflow-hidden rounded-md border shadow-xl antialiased backface-hidden">
          <div className="border-input-outline/70 flex items-center gap-2 border-b px-3 py-2">
            <IoSearchOutline className="text-secondary h-4 w-4 shrink-0" />
            <input
              aria-label={`Buscar ${noun}`}
              className="text-primary placeholder:text-secondary/60 w-full bg-transparent text-sm outline-none"
              placeholder={`Buscar ${noun} por candado, placa, marcaje o nombre...`}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5">
            {filteredOptions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-3 py-5 text-center">
                <p className="text-secondary text-xs">
                  No se encontró ningún {noun} que coincida con la búsqueda.
                </p>
                <Button size="sm" variant="secondary" onClick={handleOpenQuickCreate}>
                  <IoAddOutline className="mr-1 h-4 w-4" />
                  Crear {noun} ahora
                </Button>
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const primary = getPrimaryCode(opt)
                const isSelected = opt.id === value

                return (
                  <button
                    key={opt.id}
                    className={clsx(
                      'focus-field-inset flex w-full cursor-pointer items-center gap-2.5 rounded px-2.5 py-2 text-left transition-colors',
                      isSelected ? 'bg-action/12 text-action' : 'hover:bg-hover-overlay',
                    )}
                    type="button"
                    onClick={() => {
                      onChange(opt.id)
                      setIsOpen(false)
                      setSearch('')
                    }}
                  >
                    <BirdPixelAvatar
                      plumage={opt.plumage}
                      sex={opt.sex}
                      size="xs"
                      status={opt.status}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-primary truncate text-xs font-semibold">
                        {opt.name ? `${opt.name} · ` : ''}
                        {primary.label} {primary.value}
                      </p>
                      <p className="text-secondary truncate text-[11px]">
                        {[
                          opt.lockNumber ? `C:${opt.lockNumber}` : null,
                          opt.plateNumber ? `P:${opt.plateNumber}` : null,
                          opt.markNumber ? `M:${opt.markNumber}` : null,
                          PLUMAGE_SHORT_LABELS[opt.plumage],
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                        {opt.status === 'DECOMMISSIONED' ? ' · Baja' : ''}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
