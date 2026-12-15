import { Search } from 'lucide-react'
import { Field } from './Field'

interface InspectPanelProps {
  modelId: string
  error?: string
  busy: boolean
  connected: boolean
  onModelIdChange: (value: string) => void
  onRead: () => void
  onAssess: () => void
  onSample: () => void
}

export function InspectPanel({
  modelId,
  error,
  busy,
  connected,
  onModelIdChange,
  onRead,
  onAssess,
  onSample,
}: InspectPanelProps) {
  return (
    <section className="tool-panel claim-panel">
      <div className="panel-heading">
        <span className="panel-icon secondary">
          <Search size={20} />
        </span>
        <div>
          <h2>Inspect &amp; assess</h2>
          <p>Public reads need no wallet. Anyone can run adjudication.</p>
        </div>
        <button type="button" className="text-button" onClick={onSample}>
          Live sample
        </button>
      </div>
      <div className="form-stack">
        <Field label="Model ID" error={error}>
          <input
            value={modelId}
            onChange={(event) => onModelIdChange(event.target.value)}
            placeholder="demo-model-v1"
          />
        </Field>
      </div>
      <div className="screen-actions">
        <button type="button" className="secondary-button" onClick={onRead}>
          Read assessment
        </button>
        <button
          type="button"
          className="primary-button"
          disabled={busy || !connected}
          onClick={onAssess}
        >
          Assess claim
        </button>
      </div>
      <div className="inspect-divider">
        <span>How assessment works</span>
      </div>
      <p className="panel-footnote">
        Validators independently fetch both sources, agree on whether each
        supports the claim, and contract code applies the fixed decision table.
      </p>
    </section>
  )
}
