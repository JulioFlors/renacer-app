'use client'

import { useState, useSyncExternalStore } from 'react'
import clsx from 'clsx'
import {
  IoFingerPrintOutline,
  IoInformationCircleOutline,
  IoKeyOutline,
  IoLockClosedOutline,
  IoMailOutline,
  IoShieldCheckmarkOutline,
  IoTrashOutline,
  IoWarningOutline,
} from 'react-icons/io5'

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  Heading,
  Input,
  Modal,
} from '@/components'
import { passkey, recordDevicePasskey, removeDevicePasskey } from '@/lib'
import { useToastStore } from '@/store'

export interface AccountUser {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'USER'
}

export interface SerializedPasskey {
  id: string
  name: string | null
  deviceType: string
  backedUp: boolean
  transports: string | null
  createdAt: string | null
}

type AttachmentMode = 'auto' | 'platform'

interface WebAuthnStatus {
  checked: boolean
  isSecureContext: boolean
  supported: boolean
}

interface AccountViewProps {
  user: AccountUser
  initialPasskeys: SerializedPasskey[]
}

const DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function formatDate(isoDate: string | null): string {
  if (!isoDate) return 'Fecha no disponible'

  const parsed = new Date(isoDate)

  if (Number.isNaN(parsed.getTime())) return 'Fecha no disponible'

  return DATE_FORMATTER.format(parsed)
}

function getDeviceTypeLabel(deviceType: string): string {
  if (deviceType === 'multiDevice') return 'Multidispositivo'
  if (deviceType === 'singleDevice') return 'Dispositivo único'

  return deviceType
}

function isCancellationError(code?: string, message?: string): boolean {
  const normalizedCode = code?.toUpperCase() ?? ''
  const normalizedMessage = message?.toLowerCase() ?? ''

  return (
    normalizedCode.includes('CANCEL') ||
    normalizedCode === 'ERROR_CEREMONY_ABORTED' ||
    normalizedMessage.includes('cancel') ||
    normalizedMessage.includes('notallowed')
  )
}

const subscribeNoop = () => () => {}

const getClientSnapshot = () => true
const getServerSnapshot = () => false

export function AccountView({ user, initialPasskeys }: AccountViewProps) {
  const addToast = useToastStore((state) => state.addToast)
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot)

  const [passkeys, setPasskeys] = useState<SerializedPasskey[]>(initialPasskeys)
  const [deviceName, setDeviceName] = useState('')
  const [attachmentMode, setAttachmentMode] = useState<AttachmentMode>('auto')
  const [isRegistering, setIsRegistering] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<SerializedPasskey | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const webAuthnStatus: WebAuthnStatus = isClient
    ? {
        checked: true,
        isSecureContext: window.isSecureContext,
        supported: window.isSecureContext && typeof window.PublicKeyCredential !== 'undefined',
      }
    : {
        checked: false,
        isSecureContext: true,
        supported: false,
      }

  const refreshPasskeys = async () => {
    setIsRefreshing(true)

    try {
      const result = await passkey.listUserPasskeys()

      if (result.error || !result.data) {
        addToast('No se pudo actualizar la lista de llaves biométricas.', 'error')

        return
      }

      const mapped: SerializedPasskey[] = result.data.map((item) => ({
        id: item.id,
        name: item.name ?? null,
        deviceType: item.deviceType,
        backedUp: item.backedUp,
        transports: item.transports ?? null,
        createdAt:
          item.createdAt instanceof Date
            ? item.createdAt.toISOString()
            : typeof item.createdAt === 'string'
              ? item.createdAt
              : null,
      }))

      setPasskeys(mapped)
    } catch {
      addToast('Error al consultar las llaves registradas.', 'error')
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleRegisterPasskey = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!webAuthnStatus.supported || isRegistering) return

    const trimmedName = deviceName.trim()

    setIsRegistering(true)

    try {
      const result = await passkey.addPasskey({
        ...(trimmedName ? { name: trimmedName } : {}),
        ...(attachmentMode === 'platform' ? { authenticatorAttachment: 'platform' } : {}),
      })

      if (result.error) {
        const errorCode = 'code' in result.error ? result.error.code : undefined

        if (isCancellationError(errorCode, result.error.message)) {
          addToast('Registro cancelado en el dispositivo.', 'info')
        } else if (errorCode === 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED') {
          addToast('Este dispositivo ya tiene una llave registrada para tu cuenta.', 'warning')
        } else {
          addToast(
            'No se pudo registrar la llave biométrica. Verifica que tu dispositivo soporte Passkeys.',
            'error',
          )
        }

        return
      }

      if (result.data?.id) {
        recordDevicePasskey(user.id, result.data.id)
      }

      setDeviceName('')
      addToast('Llave biométrica registrada correctamente.', 'success')
      await refreshPasskeys()
    } catch {
      addToast('Registro cancelado o no completado en el dispositivo.', 'info')
    } finally {
      setIsRegistering(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete || isDeleting) return

    setIsDeleting(true)

    try {
      const result = await passkey.deletePasskey({
        id: pendingDelete.id,
      })

      if (result.error) {
        addToast('No se pudo eliminar la llave biométrica.', 'error')

        return
      }

      removeDevicePasskey(user.id, pendingDelete.id)
      setPasskeys((prev) => prev.filter((item) => item.id !== pendingDelete.id))
      setPendingDelete(null)
      addToast('Llave biométrica eliminada.', 'success')
    } catch {
      addToast('Ocurrió un error al eliminar la llave biométrica.', 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  const canRegister = webAuthnStatus.checked && webAuthnStatus.supported

  return (
    <div className="space-y-6">
      <Heading
        description="Consulta tu perfil de acceso privado y administra las llaves biométricas (Passkeys) vinculadas a tus dispositivos."
        title="Cuenta y seguridad"
      />

      {/* Tarjeta 1: Perfil de acceso */}
      <Card>
        <CardHeader>
          <div className="tds-sm:flex-row tds-sm:items-center tds-sm:justify-between flex flex-col gap-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <IoShieldCheckmarkOutline aria-hidden="true" className="text-secondary h-5 w-5" />
                <span>Perfil de acceso</span>
              </CardTitle>
              <CardDescription>
                Información de la cuenta autorizada en Finca Renacer.
              </CardDescription>
            </div>

            <Badge className="w-fit" variant={user.role === 'ADMIN' ? 'info' : 'secondary'}>
              {user.role === 'ADMIN' ? 'Administrador' : 'Usuario'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <div className="tds-sm:grid-cols-2 grid grid-cols-1 gap-6">
            <div className="space-y-1">
              <p className="text-secondary text-xs font-semibold tracking-wide uppercase">Nombre</p>
              <p className="text-primary text-sm font-medium">{user.name}</p>
            </div>

            <div className="space-y-1">
              <p className="text-secondary text-xs font-semibold tracking-wide uppercase">
                Correo electrónico
              </p>
              <p className="text-primary flex items-center gap-2 text-sm font-medium break-all">
                <IoMailOutline aria-hidden="true" className="text-secondary h-4 w-4 shrink-0" />
                <span>{user.email}</span>
              </p>
            </div>
          </div>

          <div className="border-input-outline tds-sm:flex-row tds-sm:items-center mt-6 flex flex-col gap-3 border-t pt-5">
            <div className="flex items-center gap-2">
              <IoLockClosedOutline aria-hidden="true" className="text-secondary h-4 w-4 shrink-0" />
              <span className="text-secondary text-sm">Correo y contraseña</span>
              <Badge size="sm" variant="success">
                Activo
              </Badge>
            </div>

            <div className="tds-sm:pl-4 tds-sm:border-input-outline tds-sm:border-l flex items-center gap-2">
              <IoFingerPrintOutline
                aria-hidden="true"
                className="text-secondary h-4 w-4 shrink-0"
              />
              <span className="text-secondary text-sm">Llaves biométricas</span>
              <Badge size="sm" variant={passkeys.length > 0 ? 'info' : 'secondary'}>
                {passkeys.length} {passkeys.length === 1 ? 'registrada' : 'registradas'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tarjeta 2: Acceso biométrico (Passkeys) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <IoFingerPrintOutline aria-hidden="true" className="text-secondary h-5 w-5" />
            <span>Acceso biométrico (Passkeys)</span>
          </CardTitle>
          <CardDescription>
            Vincula tu huella digital, Face ID, Windows Hello o el teléfono para entrar sin escribir
            tu contraseña.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {/* Avisos de compatibilidad / contexto seguro */}
          {webAuthnStatus.checked && !webAuthnStatus.isSecureContext && (
            <div
              className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300"
              role="alert"
            >
              <IoWarningOutline aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold">Se requiere conexión segura (HTTPS o localhost)</p>
                <p className="text-xs leading-relaxed opacity-90">
                  Los navegadores bloquean las llaves biométricas en direcciones IP locales por HTTP
                  (por ejemplo <code>http://192.168.x.x:3000</code>). Abre la aplicación mediante{' '}
                  <code>http://localhost:3000</code> en tu computadora o usando{' '}
                  <code>https://</code> en producción para registrar y usar Passkeys.
                </p>
              </div>
            </div>
          )}

          {webAuthnStatus.checked &&
            webAuthnStatus.isSecureContext &&
            !webAuthnStatus.supported && (
              <div
                className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300"
                role="alert"
              >
                <IoWarningOutline aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-semibold">Navegador no compatible con WebAuthn</p>
                  <p className="text-xs leading-relaxed opacity-90">
                    Este navegador no soporta Passkeys. Prueba con una versión actualizada de
                    Chrome, Edge, Safari o Firefox.
                  </p>
                </div>
              </div>
            )}

          {/* Formulario de registro */}
          <form
            className="border-input-outline bg-hover-overlay/30 space-y-4 rounded-xl border p-4"
            onSubmit={handleRegisterPasskey}
          >
            <div className="space-y-1.5">
              <FormField htmlFor="passkey-device-name" label="Nombre del dispositivo">
                <Input
                  aria-describedby="passkey-device-name-hint"
                  disabled={!canRegister || isRegistering}
                  id="passkey-device-name"
                  maxLength={80}
                  placeholder="Ej. Laptop Windows, Celular Android"
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                />
              </FormField>
              <p className="text-secondary text-xs" id="passkey-device-name-hint">
                Opcional. Ayuda a identificar cada dispositivo si decides revocarlo más adelante.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-primary text-xs font-semibold">Tipo de autenticador</p>
              <div className="tds-sm:grid-cols-2 grid grid-cols-1 gap-2.5">
                <button
                  className={clsx(
                    'focus-ring cursor-pointer rounded-lg border px-3.5 py-2.5 text-left transition-[color,background-color,border-color] duration-200',
                    attachmentMode === 'auto'
                      ? 'border-blue-500/60 bg-blue-500/10 text-primary'
                      : 'border-input-outline bg-canvas text-secondary hover:text-primary',
                  )}
                  disabled={!canRegister || isRegistering}
                  type="button"
                  onClick={() => setAttachmentMode('auto')}
                >
                  <p className="text-xs font-semibold">Cualquier dispositivo</p>
                  <p className="mt-0.5 text-[11px] leading-snug opacity-80">
                    Huella local, gestor de claves o celular por código QR.
                  </p>
                </button>

                <button
                  className={clsx(
                    'focus-ring cursor-pointer rounded-lg border px-3.5 py-2.5 text-left transition-[color,background-color,border-color] duration-200',
                    attachmentMode === 'platform'
                      ? 'border-blue-500/60 bg-blue-500/10 text-primary'
                      : 'border-input-outline bg-canvas text-secondary hover:text-primary',
                  )}
                  disabled={!canRegister || isRegistering}
                  type="button"
                  onClick={() => setAttachmentMode('platform')}
                >
                  <p className="text-xs font-semibold">Solo este dispositivo</p>
                  <p className="mt-0.5 text-[11px] leading-snug opacity-80">
                    Huella o rostro integrado (Windows Hello, Touch ID / Face ID).
                  </p>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <Button
                className="tds-sm:w-auto w-full gap-2"
                disabled={!canRegister}
                isLoading={isRegistering}
                type="submit"
                variant="primary"
              >
                <IoFingerPrintOutline aria-hidden="true" className="h-4 w-4" />
                <span>
                  {isRegistering ? 'Esperando dispositivo...' : 'Registrar llave biométrica'}
                </span>
              </Button>
            </div>
          </form>

          {/* Lista de llaves registradas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-primary text-sm font-semibold">Dispositivos vinculados</h4>
              {isRefreshing && <span className="text-secondary text-xs">Actualizando...</span>}
            </div>

            {passkeys.length === 0 ? (
              <div className="border-input-outline flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center">
                <IoKeyOutline
                  aria-hidden="true"
                  className="text-secondary mb-2 h-7 w-7 opacity-70"
                />
                <p className="text-primary text-sm font-medium">
                  Aún no tienes llaves biométricas registradas
                </p>
                <p className="text-secondary mt-1 max-w-md text-xs leading-relaxed">
                  Registra tu primer dispositivo arriba para poder iniciar sesión con huella digital
                  o reconocimiento facial.
                </p>
              </div>
            ) : (
              <ul className="divide-input-outline border-input-outline divide-y rounded-xl border">
                {passkeys.map((item) => (
                  <li
                    key={item.id}
                    className="tds-sm:flex-row tds-sm:items-center tds-sm:justify-between flex flex-col gap-3 px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="bg-hover-overlay text-secondary mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                        <IoFingerPrintOutline aria-hidden="true" className="h-5 w-5" />
                      </span>

                      <div className="min-w-0 space-y-1">
                        <p className="text-primary truncate text-sm font-semibold">
                          {item.name || 'Dispositivo sin nombre'}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge size="sm" variant={item.backedUp ? 'success' : 'secondary'}>
                            {item.backedUp ? 'Sincronizada' : 'Local'}
                          </Badge>
                          <Badge size="sm" variant="outline">
                            {getDeviceTypeLabel(item.deviceType)}
                          </Badge>
                          <span className="text-secondary text-xs">
                            Registrada el {formatDate(item.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="tds-sm:justify-end flex shrink-0 justify-end">
                      <Button
                        aria-label={`Eliminar llave ${item.name || 'sin nombre'}`}
                        className="gap-1.5 text-red-600 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400"
                        size="sm"
                        variant="ghost"
                        onClick={() => setPendingDelete(item)}
                      >
                        <IoTrashOutline aria-hidden="true" className="h-4 w-4" />
                        <span>Eliminar</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Nota educativa breve */}
          <div className="border-input-outline text-secondary flex items-start gap-2.5 border-t pt-4 text-xs leading-relaxed">
            <IoInformationCircleOutline
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-blue-500"
            />
            <p>
              Tu huella digital o rostro nunca salen de tu dispositivo ni se almacenan en nuestros
              servidores. Solo se guarda una clave pública criptográfica. Tu acceso por correo y
              contraseña siempre permanece disponible como respaldo.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Modal de confirmación para eliminar llave */}
      <Modal
        footer={
          <>
            <Button
              disabled={isDeleting}
              variant="secondary"
              onClick={() => setPendingDelete(null)}
            >
              Cancelar
            </Button>
            <Button isLoading={isDeleting} variant="destructive" onClick={handleConfirmDelete}>
              {isDeleting ? 'Eliminando...' : 'Sí, eliminar llave'}
            </Button>
          </>
        }
        icon={<IoTrashOutline className="h-5 w-5 text-red-500" />}
        isOpen={pendingDelete !== null}
        size="sm"
        subtitle="Esta acción revocará el acceso biométrico desde este dispositivo."
        title="Eliminar llave biométrica"
        onClose={() => {
          if (!isDeleting) setPendingDelete(null)
        }}
      >
        <p className="text-secondary text-sm leading-relaxed">
          ¿Seguro que deseas eliminar la llave{' '}
          <strong className="text-primary">
            {pendingDelete?.name || 'Dispositivo sin nombre'}
          </strong>
          ? Podrás volver a iniciar sesión usando tu correo y contraseña o registrando el
          dispositivo nuevamente.
        </p>
      </Modal>
    </div>
  )
}
