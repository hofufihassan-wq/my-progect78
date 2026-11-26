import type {
  PlatformBackupEnvelope,
  UserProfile,
  UserSettings,
  LessonProgressRecord,
  TermReviewState
} from '@/types'

export const STORAGE_KEY = 'madar_code_platform_v1'
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024 // 2 MB strict import cap

export const DEFAULT_PROFILE: UserProfile = {
  name: 'متعلم مَدار',
  experienceLevel: 'zero',
  knownTech: [],
  goal: 'websites',
  dailyMinutes: 30,
  recommendedTrack: 'html',
  onboardingCompleted: false,
  createdAt: new Date().toISOString()
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  accent: 'electric',
  uiScale: 'md',
  editorFontSize: 14,
  editorFontFamily: 'jetbrains',
  reduceMotion: false,
  ambientMotion: true,
  welcomeChime: true,
  uiSounds: true,
  soundVolume: 0.45,
  showLineNumbers: true,
  focusMode: false,
  simulatorSpeed: 'normal',
  sidebarCollapsed: false
}

export function createEmptyPayload(): PlatformBackupEnvelope['payload'] {
  return {
    profile: { ...DEFAULT_PROFILE },
    settings: { ...DEFAULT_SETTINGS },
    lessons: {},
    drafts: {},
    favorites: [],
    searchHistory: [],
    termReviews: {},
    projectStagesCompleted: {},
    projectExplanations: {},
    debugSolvedIds: [],
    thinkingSolvedIds: [],
    achievementsUnlocked: {}
  }
}

/**
 * Guard against prototype pollution keys in parsed JSON objects.
 */
export function hasDangerousKeys(value: unknown, depth = 0): boolean {
  if (depth > 25 || value === null || typeof value !== 'object') return false
  if (Array.isArray(value)) {
    return value.some((item) => hasDangerousKeys(item, depth + 1))
  }
  const obj = value as Record<string, unknown>
  for (const key of Object.keys(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return true
    }
    if (hasDangerousKeys(obj[key], depth + 1)) return true
  }
  return false
}

export function validateBackupEnvelope(rawText: string): {
  valid: boolean
  error?: string
  data?: PlatformBackupEnvelope
} {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { valid: false, error: 'الملف فارغ ولا يحتوي على بيانات JSON.' }
  }
  if (new Blob([rawText]).size > MAX_BACKUP_BYTES) {
    return { valid: false, error: 'حجم الملف يتجاوز الحد الآمن المسموح به (2 ميغابايت).' }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return { valid: false, error: 'تعذر قراءة الملف: صيغة JSON غير صالحة.' }
  }
  if (hasDangerousKeys(parsed)) {
    return { valid: false, error: 'تم رفض الملف لاحتوائه على مفاتيح كائنات غير آمنة.' }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'بنية النسخة الاحتياطية غير صالحة.' }
  }
  const env = parsed as Partial<PlatformBackupEnvelope>
  if (env.app !== 'madar-code' || env.schemaVersion !== 1 || !env.payload || typeof env.payload !== 'object') {
    return {
      valid: false,
      error: 'هذا الملف لا يطابق مخطط النسخ الاحتياطي لمنصة مَدار كود (الإصدار 1).'
    }
  }
  const p = env.payload as Partial<PlatformBackupEnvelope['payload']>
  if (!p.profile || typeof p.profile !== 'object' || !p.settings || typeof p.settings !== 'object') {
    return { valid: false, error: 'بيانات الملف الشخصي أو الإعدادات مفقودة داخل النسخة.' }
  }

  const empty = createEmptyPayload()
  const sanitizedPayload: PlatformBackupEnvelope['payload'] = {
    profile: { ...empty.profile, ...p.profile },
    settings: { ...empty.settings, ...p.settings },
    lessons: isPlainRecord(p.lessons) ? (p.lessons as Record<string, LessonProgressRecord>) : {},
    drafts: isStringRecord(p.drafts) ? p.drafts : {},
    favorites: Array.isArray(p.favorites) ? p.favorites.filter((x): x is string => typeof x === 'string').slice(0, 500) : [],
    searchHistory: Array.isArray(p.searchHistory)
      ? p.searchHistory.filter((x): x is string => typeof x === 'string').slice(0, 30)
      : [],
    termReviews: isPlainRecord(p.termReviews) ? (p.termReviews as Record<string, TermReviewState>) : {},
    projectStagesCompleted: isStringArrayRecord(p.projectStagesCompleted) ? p.projectStagesCompleted : {},
    projectExplanations: isStringRecord(p.projectExplanations) ? p.projectExplanations : {},
    debugSolvedIds: Array.isArray(p.debugSolvedIds)
      ? p.debugSolvedIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
      : [],
    thinkingSolvedIds: Array.isArray(p.thinkingSolvedIds)
      ? p.thinkingSolvedIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
      : [],
    achievementsUnlocked: isStringRecord(p.achievementsUnlocked) ? p.achievementsUnlocked : {}
  }

  return {
    valid: true,
    data: {
      schemaVersion: 1,
      app: 'madar-code',
      exportedAt: typeof env.exportedAt === 'string' ? env.exportedAt : new Date().toISOString(),
      payload: sanitizedPayload
    }
  }
}

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v))
}

function isStringRecord(v: unknown): v is Record<string, string> {
  if (!isPlainRecord(v)) return false
  return Object.values(v).every((item) => typeof item === 'string')
}

function isStringArrayRecord(v: unknown): v is Record<string, string[]> {
  if (!isPlainRecord(v)) return false
  return Object.values(v).every((arr) => Array.isArray(arr) && arr.every((s) => typeof s === 'string'))
}

class SafeStorageService {
  private readBlockedDueToError = false

  loadState(): { payload: PlatformBackupEnvelope['payload']; storageUnavailable: boolean; readError: boolean } {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return { payload: createEmptyPayload(), storageUnavailable: true, readError: false }
      }
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        this.readBlockedDueToError = false
        return { payload: createEmptyPayload(), storageUnavailable: false, readError: false }
      }
      const parsed = JSON.parse(raw)
      if (hasDangerousKeys(parsed) || !parsed || typeof parsed !== 'object') {
        this.readBlockedDueToError = true
        return { payload: createEmptyPayload(), storageUnavailable: false, readError: true }
      }
      const empty = createEmptyPayload()
      const p = parsed as Partial<PlatformBackupEnvelope['payload']>
      this.readBlockedDueToError = false
      return {
        payload: {
          profile: { ...empty.profile, ...(isPlainRecord(p.profile) ? p.profile : {}) },
          settings: { ...empty.settings, ...(isPlainRecord(p.settings) ? p.settings : {}) },
          lessons: isPlainRecord(p.lessons) ? (p.lessons as Record<string, LessonProgressRecord>) : {},
          drafts: isStringRecord(p.drafts) ? p.drafts : {},
          favorites: Array.isArray(p.favorites) ? p.favorites.filter((x): x is string => typeof x === 'string') : [],
          searchHistory: Array.isArray(p.searchHistory)
            ? p.searchHistory.filter((x): x is string => typeof x === 'string')
            : [],
          termReviews: isPlainRecord(p.termReviews) ? (p.termReviews as Record<string, TermReviewState>) : {},
          projectStagesCompleted: isStringArrayRecord(p.projectStagesCompleted) ? p.projectStagesCompleted : {},
          projectExplanations: isStringRecord(p.projectExplanations) ? p.projectExplanations : {},
          debugSolvedIds: Array.isArray(p.debugSolvedIds)
            ? p.debugSolvedIds.filter((x): x is string => typeof x === 'string')
            : [],
          thinkingSolvedIds: Array.isArray(p.thinkingSolvedIds)
            ? p.thinkingSolvedIds.filter((x): x is string => typeof x === 'string')
            : [],
          achievementsUnlocked: isStringRecord(p.achievementsUnlocked) ? p.achievementsUnlocked : {}
        },
        storageUnavailable: false,
        readError: false
      }
    } catch {
      // Protect existing raw storage from being blindly overwritten by fallback data
      this.readBlockedDueToError = true
      return { payload: createEmptyPayload(), storageUnavailable: false, readError: true }
    }
  }

  saveState(payload: PlatformBackupEnvelope['payload'], forceOverride = false): { ok: boolean; error?: string } {
    if (this.readBlockedDueToError && !forceOverride) {
      return {
        ok: false,
        error: 'تم إيقاف الكتابة التلقائية لحماية بيانات سابقة تعذر قراءتها. يمكنك التصدير أو إعادة الضبط صراحة.'
      }
    }
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return { ok: false, error: 'التخزين المحلي غير متاح في هذه الجلسة.' }
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
      this.readBlockedDueToError = false
      return { ok: true }
    } catch {
      return { ok: false, error: 'امتلأت مساحة التخزين المحلي أو تم حظرها من المتصفح.' }
    }
  }

  createExportEnvelope(payload: PlatformBackupEnvelope['payload']): string {
    const envelope: PlatformBackupEnvelope = {
      schemaVersion: 1,
      app: 'madar-code',
      exportedAt: new Date().toISOString(),
      payload
    }
    return JSON.stringify(envelope, null, 2)
  }

  clearAll(): void {
    this.readBlockedDueToError = false
    try {
      window.localStorage?.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }
}

export const storageService = new SafeStorageService()
