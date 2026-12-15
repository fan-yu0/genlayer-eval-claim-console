import type { ClaimForm } from '../types'

export type ClaimErrors = Partial<Record<keyof ClaimForm, string>>

function idError(value: string): string | undefined {
  const id = value.trim()
  if (id.length < 3 || id.length > 80) return 'Model ID must be 3-80 characters.'
  return undefined
}

function httpsError(value: string, label: string): string | undefined {
  const url = value.trim()
  if (!url.startsWith('https://')) return `Use a public HTTPS ${label} URL.`
  if (url.length > 400) return `${label} URL must be 400 characters or fewer.`
  return undefined
}

function bpsError(value: string, label: string): string | undefined {
  if (!/^\d+$/.test(value.trim())) return `${label} must be a whole number.`
  const number = Number(value)
  if (number < 0 || number > 10000) return `${label} must be 0-10000.`
  return undefined
}

export function validateClaim(form: ClaimForm): ClaimErrors {
  const errors: ClaimErrors = {}
  const model = idError(form.modelId)
  if (model) errors.modelId = model
  const claim = httpsError(form.claimUrl, 'claim source')
  if (claim) errors.claimUrl = claim
  const evidence = httpsError(form.evidenceUrl, 'evidence')
  if (evidence) errors.evidenceUrl = evidence
  if (form.benchmark.trim().length < 2 || form.benchmark.trim().length > 80) {
    errors.benchmark = 'Benchmark must be 2-80 characters.'
  }
  const score = bpsError(form.claimedScoreBps, 'Claimed score (bps)')
  if (score) errors.claimedScoreBps = score
  const tolerance = bpsError(form.toleranceBps, 'Tolerance (bps)')
  if (tolerance) errors.toleranceBps = tolerance
  return errors
}

export function validateModelId(value: string): string | undefined {
  return idError(value)
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0
}
