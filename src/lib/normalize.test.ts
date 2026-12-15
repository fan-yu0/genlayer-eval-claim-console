import { describe, expect, it } from 'vitest'
import { normalizeAssessment } from './normalize'

const assessment = {
  publisher: '0x1234',
  model_id: 'demo-model-v1',
  claim_url: 'https://example.com/claim.md',
  evidence_url: 'https://example.com/evidence.md',
  benchmark: 'MMLU',
  claimed_score_bps: 8000,
  tolerance_bps: 50,
  state: 1,
  decision: 1,
  claim_supported: true,
  evidence_supported: true,
  benchmark_present: true,
  source_consistency: 'consistent',
  summary: 'both sources match',
  round: 1,
}

describe('evaluation assessment normalization', () => {
  it('reads live snake_case responses', () => {
    expect(normalizeAssessment(assessment)).toMatchObject({
      modelId: 'demo-model-v1',
      benchmark: 'MMLU',
      claimedScoreBps: 8000,
      toleranceBps: 50,
      claimSupported: true,
      evidenceSupported: true,
      benchmarkPresent: true,
      sourceConsistency: 'consistent',
    })
  })

  it('reads Map responses', () => {
    expect(
      normalizeAssessment(
        new Map<string, unknown>([
          ['model_id', 'model-map'],
          ['claim_supported', false],
          ['source_consistency', 'conflicting'],
        ]),
      ),
    ).toMatchObject({
      modelId: 'model-map',
      claimSupported: false,
      sourceConsistency: 'conflicting',
    })
  })

  it('rejects missing records', () => {
    expect(normalizeAssessment({})).toBeNull()
    expect(normalizeAssessment(null)).toBeNull()
  })
})
