import { describe, expect, it } from 'vitest'
import { NEW_CLAIM } from '../config'
import { hasErrors, validateClaim, validateModelId } from './validation'

describe('evaluation claim form validation', () => {
  it('accepts contract-compatible inputs', () => {
    expect(validateClaim(NEW_CLAIM)).toEqual({})
  })

  it('enforces ID, URL, benchmark, and basis-point constraints', () => {
    const errors = validateClaim({
      modelId: 'x',
      claimUrl: 'http://example.com/claim',
      evidenceUrl: 'http://example.com/evidence',
      benchmark: '',
      claimedScoreBps: '10001',
      toleranceBps: '-1',
    })
    expect(Object.keys(errors)).toEqual([
      'modelId',
      'claimUrl',
      'evidenceUrl',
      'benchmark',
      'claimedScoreBps',
      'toleranceBps',
    ])
    expect(errors.claimUrl).toBe('Use a public HTTPS claim source URL.')
    expect(errors.claimedScoreBps).toBe('Claimed score (bps) must be 0-10000.')
  })

  it('validates model IDs separately', () => {
    expect(hasErrors(validateClaim(NEW_CLAIM))).toBe(false)
    expect(validateModelId('demo-model-v1')).toBeUndefined()
    expect(validateModelId('x')).toBeDefined()
  })
})
