const STORAGE_KEY = 'renacer:passkey-device:v1'

interface DevicePasskeyEntry {
  registeredIds: string[]
  dismissed: boolean
  verifiedOnDevice?: boolean
}

type DevicePasskeyStore = Record<string, DevicePasskeyEntry>

function isDevicePasskeyEntry(value: unknown): value is DevicePasskeyEntry {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  const record = value as Record<string, unknown>

  return (
    Array.isArray(record.registeredIds) &&
    record.registeredIds.every((id) => typeof id === 'string') &&
    typeof record.dismissed === 'boolean' &&
    (record.verifiedOnDevice === undefined || typeof record.verifiedOnDevice === 'boolean')
  )
}

function isDevicePasskeyStore(value: unknown): value is DevicePasskeyStore {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  return Object.values(value).every((entry) => isDevicePasskeyEntry(entry))
}

function readStore(): DevicePasskeyStore {
  if (typeof window === 'undefined') return {}

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) return {}

    const parsed: unknown = JSON.parse(raw)

    return isDevicePasskeyStore(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeStore(store: DevicePasskeyStore): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Ignorar errores de almacenamiento (modo privado o cuota excedida)
  }
}

function getOrCreateEntry(store: DevicePasskeyStore, userId: string): DevicePasskeyEntry {
  const existing = store[userId]

  if (existing) return existing

  return {
    registeredIds: [],
    dismissed: false,
    verifiedOnDevice: false,
  }
}

export function recordDevicePasskey(userId: string, passkeyId: string): void {
  const store = readStore()
  const entry = getOrCreateEntry(store, userId)
  const nextIds = entry.registeredIds.includes(passkeyId)
    ? entry.registeredIds
    : [...entry.registeredIds, passkeyId]

  store[userId] = {
    registeredIds: nextIds,
    dismissed: false,
    verifiedOnDevice: true,
  }

  writeStore(store)
}

export function removeDevicePasskey(userId: string, passkeyId: string): void {
  const store = readStore()
  const existing = store[userId]

  if (!existing) return

  const nextIds = existing.registeredIds.filter((id) => id !== passkeyId)

  store[userId] = {
    ...existing,
    registeredIds: nextIds,
    verifiedOnDevice: nextIds.length > 0 ? existing.verifiedOnDevice : false,
  }

  writeStore(store)
}

export function dismissDevicePasskeyPrompt(userId: string): void {
  const store = readStore()
  const entry = getOrCreateEntry(store, userId)

  store[userId] = {
    ...entry,
    dismissed: true,
  }

  writeStore(store)
}

export function markDevicePasskeyVerified(userId: string): void {
  const store = readStore()
  const entry = getOrCreateEntry(store, userId)

  store[userId] = {
    ...entry,
    dismissed: false,
    verifiedOnDevice: true,
  }

  writeStore(store)
}

export function hasAnyDevicePasskey(): boolean {
  const store = readStore()

  return Object.values(store).some(
    (entry) => entry.registeredIds.length > 0 || entry.verifiedOnDevice === true,
  )
}

export function clearStaleDevicePasskeys(): void {
  const store = readStore()
  let changed = false

  for (const [userId, entry] of Object.entries(store)) {
    if (entry.registeredIds.length > 0 || entry.verifiedOnDevice === true) {
      store[userId] = {
        ...entry,
        registeredIds: [],
        verifiedOnDevice: false,
      }
      changed = true
    }
  }

  if (changed) {
    writeStore(store)
  }
}

export function syncAndShouldPromptPasskey(
  userId: string,
  activeServerPasskeyIds: string[],
): boolean {
  const store = readStore()
  const entry = getOrCreateEntry(store, userId)
  const activeSet = new Set(activeServerPasskeyIds)
  const syncedIds = entry.registeredIds.filter((id) => activeSet.has(id))
  const nextVerified = activeServerPasskeyIds.length === 0 ? false : entry.verifiedOnDevice

  if (syncedIds.length !== entry.registeredIds.length || nextVerified !== entry.verifiedOnDevice) {
    store[userId] = {
      ...entry,
      registeredIds: syncedIds,
      verifiedOnDevice: nextVerified,
    }
    writeStore(store)
  }

  const isCoveredOnDevice =
    syncedIds.length > 0 || (nextVerified === true && activeServerPasskeyIds.length > 0)

  if (isCoveredOnDevice || entry.dismissed) {
    return false
  }

  return true
}

export function getDefaultDeviceName(): string {
  if (typeof navigator === 'undefined') return 'Este dispositivo'

  const ua = navigator.userAgent

  if (/Android/i.test(ua)) return 'Celular Android'
  if (/iPhone/i.test(ua)) return 'iPhone'
  if (/iPad/i.test(ua)) return 'iPad'
  if (/Windows/i.test(ua)) return 'Windows'
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac'

  return 'Este dispositivo'
}
