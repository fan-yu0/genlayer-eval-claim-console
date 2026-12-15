export interface ClaimForm {
  modelId: string
  claimUrl: string
  evidenceUrl: string
  benchmark: string
  claimedScoreBps: string
  toleranceBps: string
}

export interface EvalAssessment {
  publisher: string
  modelId: string
  claimUrl: string
  evidenceUrl: string
  benchmark: string
  claimedScoreBps: number
  toleranceBps: number
  state: number
  decision: number
  claimSupported: boolean
  evidenceSupported: boolean
  benchmarkPresent: boolean
  sourceConsistency: string
  summary: string
  round: number
}

export type WriteAction = 'register' | 'assess' | 'withdraw'
export type TransactionPhase =
  | 'idle'
  | 'preparing'
  | 'signing'
  | 'submitted'
  | 'finalized'
  | 'error'

export interface TransactionState {
  phase: TransactionPhase
  action?: WriteAction
  hash?: string
  message?: string
}

export interface Notice {
  tone: 'success' | 'error' | 'info'
  message: string
}
