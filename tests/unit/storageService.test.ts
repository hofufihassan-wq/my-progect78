import { describe, expect, it } from 'vitest'
import {
  MAX_BACKUP_BYTES,
  createEmptyPayload,
  hasDangerousKeys,
  storageService,
  validateBackupEnvelope
} from '@/services/storageService'

describe('Safe Storage & Backup Validation', () => {
  it('rejects prototype pollution payloads', () => {
    const malicious = '{"schemaVersion":1,"app":"madar-code","payload":{"profile":{},"settings":{},"__proto__":{"polluted":true}}}'
    const parsed = JSON.parse(malicious)
    expect(hasDangerousKeys(parsed)).toBe(true)
    const check = validateBackupEnvelope(malicious)
    expect(check.valid).toBe(false)
  })

  it('rejects oversized backup files (> 2MB)', () => {
    const huge = 'a'.repeat(MAX_BACKUP_BYTES + 100)
    const check = validateBackupEnvelope(huge)
    expect(check.valid).toBe(false)
  })

  it('rejects unknown app schemas and corrupted JSON', () => {
    expect(validateBackupEnvelope('{broken').valid).toBe(false)
    expect(validateBackupEnvelope('{"app":"other-app","schemaVersion":1,"payload":{}}').valid).toBe(false)
  })

  it('validates and round-trips a clean backup envelope', () => {
    const payload = createEmptyPayload()
    payload.profile.name = 'حسن'
    payload.favorites = ['js-filter']
    const json = storageService.createExportEnvelope(payload)
    const check = validateBackupEnvelope(json)
    expect(check.valid).toBe(true)
    expect(check.data?.payload.profile.name).toBe('حسن')
    expect(check.data?.payload.favorites).toEqual(['js-filter'])
  })
})
