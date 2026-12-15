import type { EvalAssessment } from '../types'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value instanceof Map) return Object.fromEntries(value.entries())
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function numberValue(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function normalizeAssessment(raw: unknown): EvalAssessment | null {
  const record = asRecord(raw)
  const modelId = String(record?.model_id ?? record?.modelId ?? '').trim()
  if (!record || !modelId) return null
  return {
    publisher: String(record.publisher ?? ''),
    modelId,
    claimUrl: String(record.claim_url ?? record.claimUrl ?? ''),
    evidenceUrl: String(record.evidence_url ?? record.evidenceUrl ?? ''),
    benchmark: String(record.benchmark ?? ''),
    claimedScoreBps: numberValue(
      record.claimed_score_bps ?? record.claimedScoreBps,
    ),
    toleranceBps: numberValue(record.tolerance_bps ?? record.toleranceBps),
    state: numberValue(record.state),
    decision: numberValue(record.decision),
    claimSupported: Boolean(
      record.claim_supported ?? record.claimSupported,
    ),
    evidenceSupported: Boolean(
      record.evidence_supported ?? record.evidenceSupported,
    ),
    benchmarkPresent: Boolean(
      record.benchmark_present ?? record.benchmarkPresent,
    ),
    sourceConsistency: String(
      record.source_consistency ?? record.sourceConsistency ?? '',
    ),
    summary: String(record.summary ?? ''),
    round: numberValue(record.round),
  }
}
