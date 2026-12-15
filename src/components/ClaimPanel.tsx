import { ClipboardList, RotateCcw } from 'lucide-react'
import type { ClaimErrors } from '../lib/validation'
import type { ClaimForm } from '../types'
import { Field } from './Field'

interface ClaimPanelProps {
  form: ClaimForm
  errors: ClaimErrors
  busy: boolean
  connected: boolean
  onChange: (field: keyof ClaimForm, value: string) => void
  onReset: () => void
  onSubmit: () => void
}

export function ClaimPanel({
  form,
  errors,
  busy,
  connected,
  onChange,
  onReset,
  onSubmit,
}: ClaimPanelProps) {
  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <span className="panel-icon">
          <ClipboardList size={20} />
        </span>
        <div>
          <h2>Register a benchmark claim</h2>
          <p>Anchor the claim source, independent evidence, benchmark, and tolerance.</p>
        </div>
        <button type="button" className="text-button" onClick={onReset}>
          <RotateCcw size={13} /> Reset
        </button>
      </div>
      <div className="form-stack">
        <div className="form-grid">
          <Field label="Model ID" error={errors.modelId}>
            <input
              value={form.modelId}
              onChange={(event) => onChange('modelId', event.target.value)}
              placeholder="demo-model-v1"
            />
          </Field>
          <Field label="Benchmark" error={errors.benchmark}>
            <input
              value={form.benchmark}
              onChange={(event) => onChange('benchmark', event.target.value)}
              placeholder="MMLU"
            />
          </Field>
        </div>
        <Field label="Claim source URL" hint="HTTPS" error={errors.claimUrl}>
          <input
            type="url"
            value={form.claimUrl}
            onChange={(event) => onChange('claimUrl', event.target.value)}
          />
        </Field>
        <Field label="Independent evidence URL" hint="HTTPS" error={errors.evidenceUrl}>
          <input
            type="url"
            value={form.evidenceUrl}
            onChange={(event) => onChange('evidenceUrl', event.target.value)}
          />
        </Field>
        <div className="form-grid">
          <Field label="Claimed score" hint="basis points" error={errors.claimedScoreBps}>
            <input
              type="number"
              min="0"
              max="10000"
              value={form.claimedScoreBps}
              onChange={(event) => onChange('claimedScoreBps', event.target.value)}
            />
          </Field>
          <Field label="Tolerance" hint="basis points" error={errors.toleranceBps}>
            <input
              type="number"
              min="0"
              max="10000"
              value={form.toleranceBps}
              onChange={(event) => onChange('toleranceBps', event.target.value)}
            />
          </Field>
        </div>
      </div>
      <button
        type="button"
        className="primary-button full-width"
        disabled={busy || !connected}
        onClick={onSubmit}
      >
        {connected ? 'Register claim on GenLayer' : 'Connect wallet to register'}
      </button>
      <p className="panel-footnote">
        10000 bps = 100%. Validators extract only whether each source supports
        the claim; deterministic code applies the tolerance.
      </p>
    </section>
  )
}
