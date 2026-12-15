import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleSlash,
  FileSearch,
  LoaderCircle,
  RotateCcw,
  ShieldQuestion,
  XCircle,
} from 'lucide-react'
import { CONTRACT_SOURCE_URL, decisionMeta } from '../config'
import type { EvalAssessment } from '../types'

interface AssessmentResultProps {
  assessment: EvalAssessment | null
  verified: boolean
  reading: boolean
  busy: boolean
  canWithdraw: boolean
  onWithdraw: () => void
}

function formatScore(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`
}

function boolLabel(value: boolean) {
  return value ? 'Yes' : 'No'
}

export function AssessmentResult({
  assessment,
  verified,
  reading,
  busy,
  canWithdraw,
  onWithdraw,
}: AssessmentResultProps) {
  if (reading) {
    return (
      <section className="result-panel loading-state">
        <LoaderCircle className="spin" size={23} /> Reading the live assessment...
      </section>
    )
  }
  if (!assessment) {
    return (
      <section className="result-panel empty-state">
        <span className="empty-icon">
          <FileSearch size={24} />
        </span>
        <div>
          <h2>No on-chain assessment loaded</h2>
          <p>
            Load the live sample or enter a model ID. Public reads never require
            a wallet.
          </p>
        </div>
      </section>
    )
  }

  const withdrawn = assessment.state === 2
  const meta = decisionMeta(assessment.decision, assessment.state)
  const title = withdrawn ? 'Claim withdrawn' : meta.label
  const Icon = withdrawn
    ? CircleSlash
    : assessment.decision === 1
      ? CheckCircle2
      : assessment.decision === 2
        ? ShieldQuestion
        : assessment.decision === 3
          ? XCircle
          : CircleAlert
  const tone = withdrawn ? 'blocked' : meta.tone

  return (
    <section className={`result-panel decision-${tone}`}>
      <div className="decision-hero">
        <span className="decision-icon">
          <Icon size={27} />
        </span>
        <div className="decision-copy">
          <p className="eyebrow">Validator-backed claim verdict</p>
          <h2>{title}</h2>
          <p>
            {withdrawn
              ? 'The publisher withdrew this claim, so the verification gate is closed.'
              : assessment.summary || meta.description}
          </p>
        </div>
        <div className="decision-release">
          <span>Verification gate</span>
          <strong>{verified ? 'Open' : 'Closed'}</strong>
          <code>{assessment.modelId}</code>
        </div>
      </div>

      <div className="metric-strip">
        <div>
          <span>Benchmark</span>
          <strong className="metric-small">{assessment.benchmark || 'Unknown'}</strong>
          <small>{assessment.modelId}</small>
        </div>
        <div>
          <span>Claimed score</span>
          <strong className="metric-small">{formatScore(assessment.claimedScoreBps)}</strong>
          <small>{assessment.claimedScoreBps} bps</small>
        </div>
        <div>
          <span>Tolerance</span>
          <strong>{assessment.toleranceBps}</strong>
          <small>basis points</small>
        </div>
        <div>
          <span>Claim source</span>
          <strong className="metric-small">
            {boolLabel(assessment.claimSupported)}
          </strong>
          <small>supports the score</small>
        </div>
        <div>
          <span>Independent evidence</span>
          <strong className="metric-small">
            {boolLabel(assessment.evidenceSupported)}
          </strong>
          <small>supports the score</small>
        </div>
        <div>
          <span>Round</span>
          <strong>{assessment.round}</strong>
          <small>
            {assessment.state === 1
              ? 'Assessed'
              : assessment.state === 2
                ? 'Withdrawn'
                : 'Draft'}
          </small>
        </div>
      </div>

      <div className="result-grid">
        <section className="result-section">
          <div className="section-title-row">
            <h3>Evidence read by validators</h3>
            <span>{assessment.sourceConsistency || 'unknown'} consistency</span>
          </div>
          <dl className="evidence-list">
            <div>
              <dt>Claim source supports the score</dt>
              <dd className={assessment.claimSupported ? 'ok' : 'warn'}>
                {assessment.claimSupported && <Check size={12} />}
                {boolLabel(assessment.claimSupported)}
              </dd>
            </div>
            <div>
              <dt>Independent evidence supports the score</dt>
              <dd className={assessment.evidenceSupported ? 'ok' : 'warn'}>
                {assessment.evidenceSupported && <Check size={12} />}
                {boolLabel(assessment.evidenceSupported)}
              </dd>
            </div>
            <div>
              <dt>Benchmark present in both sources</dt>
              <dd className={assessment.benchmarkPresent ? 'ok' : 'warn'}>
                {assessment.benchmarkPresent && <Check size={12} />}
                {boolLabel(assessment.benchmarkPresent)}
              </dd>
            </div>
            <div>
              <dt>Source consistency</dt>
              <dd className={assessment.sourceConsistency === 'consistent' ? 'ok' : 'warn'}>
                {assessment.sourceConsistency || 'unknown'}
              </dd>
            </div>
          </dl>
          <div className="result-links">
            <a href={assessment.claimUrl} target="_blank" rel="noreferrer">
              Claim source <ArrowUpRight size={13} />
            </a>
            <a href={assessment.evidenceUrl} target="_blank" rel="noreferrer">
              Independent evidence <ArrowUpRight size={13} />
            </a>
            <a href={CONTRACT_SOURCE_URL} target="_blank" rel="noreferrer">
              Contract source <ArrowUpRight size={13} />
            </a>
          </div>
        </section>

        <section className="result-section quote-section">
          <div className="section-title-row">
            <h3>Verification gate</h3>
            <span>is_verified()</span>
          </div>
          <div className="quote-result">
            <span>Current on-chain signal</span>
            <strong>{verified ? 'VERIFIED' : 'BLOCKED'}</strong>
            <small>
              {verified
                ? 'Both sources support the claimed score within tolerance.'
                : 'The claim does not currently pass verification.'}
            </small>
          </div>
          <dl className="evidence-list award-facts">
            <div>
              <dt>Claim state</dt>
              <dd className={withdrawn ? 'warn' : 'ok'}>
                {assessment.state === 1
                  ? 'Assessed'
                  : assessment.state === 2
                    ? 'Withdrawn'
                    : 'Draft'}
              </dd>
            </div>
            <div>
              <dt>Publisher</dt>
              <dd>{assessment.publisher || 'unavailable'}</dd>
            </div>
          </dl>
          {canWithdraw && !withdrawn && (
            <button
              type="button"
              className="withdraw-button"
              disabled={busy}
              onClick={onWithdraw}
            >
              <RotateCcw size={13} /> Withdraw claim as publisher
            </button>
          )}
        </section>
      </div>
    </section>
  )
}
