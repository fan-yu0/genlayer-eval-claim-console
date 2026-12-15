import type { ClaimForm } from './types'

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS ||
  '0x6F720E0DA299b66dDD298A8e3188063A8b78f3Db'
export const GENLAYER_RPC_URL =
  import.meta.env.VITE_GENLAYER_RPC_URL || 'https://studio.genlayer.com/api'
export const EXPLORER_URL = 'https://explorer-studio.genlayer.com'
export const CONTRACT_URL = EXPLORER_URL + '/address/' + CONTRACT_ADDRESS
export const SOURCE_URL =
  'https://github.com/Fan-Yu0/genlayer-eval-claim-console'
export const CONTRACT_SOURCE_URL =
  SOURCE_URL + '/blob/master/contracts/eval_claim_gate.py'
export const SAMPLE_MODEL_ID = 'demo-model-v1'
export const SAMPLE_CLAIM_URL =
  'https://raw.githubusercontent.com/fan-yu0/genlayer-eval-claim-gate/master/examples/claim-source.md'
export const SAMPLE_EVIDENCE_URL =
  'https://raw.githubusercontent.com/fan-yu0/genlayer-eval-claim-gate/master/examples/independent-evidence.md'

export const NEW_CLAIM: ClaimForm = {
  modelId: 'demo-model-v2',
  claimUrl: SAMPLE_CLAIM_URL,
  evidenceUrl: SAMPLE_EVIDENCE_URL,
  benchmark: 'MMLU',
  claimedScoreBps: '8000',
  toleranceBps: '50',
}

export const SAMPLE_CLAIM: ClaimForm = {
  modelId: SAMPLE_MODEL_ID,
  claimUrl: SAMPLE_CLAIM_URL,
  evidenceUrl: SAMPLE_EVIDENCE_URL,
  benchmark: 'MMLU',
  claimedScoreBps: '8000',
  toleranceBps: '50',
}

export const DECISION_META = {
  0: {
    label: 'Awaiting assessment',
    shortLabel: 'Draft',
    tone: 'neutral',
    description: 'The claim is registered and ready for validator review.',
  },
  1: {
    label: 'Claim verified',
    shortLabel: 'Verified',
    tone: 'clear',
    description: 'Both sources support the claimed score within tolerance.',
  },
  2: {
    label: 'Human review required',
    shortLabel: 'Review',
    tone: 'review',
    description: 'The benchmark is absent or the sources conflict.',
  },
  3: {
    label: 'Claim rejected',
    shortLabel: 'Rejected',
    tone: 'blocked',
    description: 'Independent evidence does not support the claimed score.',
  },
} as const

export const WITHDRAWN_META = {
  label: 'Claim withdrawn',
  shortLabel: 'Withdrawn',
  tone: 'blocked',
  description: 'The publisher withdrew this claim.',
} as const

export function decisionMeta(decision: number, state: number) {
  if (state === 2) return WITHDRAWN_META
  return DECISION_META[decision as keyof typeof DECISION_META] || DECISION_META[0]
}
