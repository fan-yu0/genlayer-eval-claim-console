import {
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Info,
  ShieldCheck,
  WalletCards,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { ClaimPanel } from './components/ClaimPanel'
import { InspectPanel } from './components/InspectPanel'
import { AssessmentResult } from './components/AssessmentResult'
import { TransactionBanner } from './components/TransactionBanner'
import {
  CONTRACT_SOURCE_URL,
  CONTRACT_URL,
  NEW_CLAIM,
  SAMPLE_CLAIM,
  SAMPLE_CLAIM_URL,
  SAMPLE_EVIDENCE_URL,
  SAMPLE_MODEL_ID,
  SOURCE_URL,
} from './config'
import { useWallet } from './hooks/useWallet'
import {
  assessClaim,
  readAssessment,
  readVerified,
  registerClaim,
  withdrawClaim,
} from './lib/contract'
import {
  hasErrors,
  validateClaim,
  validateModelId,
  type ClaimErrors,
} from './lib/validation'
import type {
  ClaimForm,
  EvalAssessment,
  Notice,
  TransactionState,
} from './types'
import './App.css'

function errorMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback
}

function App() {
  const wallet = useWallet()
  const [claimForm, setClaimForm] = useState<ClaimForm>(NEW_CLAIM)
  const [claimErrors, setClaimErrors] = useState<ClaimErrors>({})
  const [inspectId, setInspectId] = useState(SAMPLE_MODEL_ID)
  const [inspectError, setInspectError] = useState<string>()
  const [assessment, setAssessment] = useState<EvalAssessment | null>(null)
  const [verified, setVerified] = useState(false)
  const [reading, setReading] = useState(true)
  const [transaction, setTransaction] = useState<TransactionState>({
    phase: 'idle',
  })
  const [notice, setNotice] = useState<Notice | null>(null)
  const busy = ['preparing', 'signing', 'submitted'].includes(
    transaction.phase,
  )

  const loadRecord = useCallback(
    async (modelId: string, announce = true) => {
      const error = validateModelId(modelId)
      if (error) {
        setInspectError(error)
        return
      }
      setInspectError(undefined)
      setReading(true)
      if (announce) setNotice(null)
      try {
        const nextAssessment = await readAssessment(modelId)
        setAssessment(nextAssessment)
        if (!nextAssessment) {
          setVerified(false)
          if (announce) {
            setNotice({
              tone: 'info',
              message: 'No claim with this model ID was found.',
            })
          }
          return
        }
        setVerified(await readVerified(modelId))
      } catch (cause) {
        setNotice({
          tone: 'error',
          message: errorMessage(cause, 'Could not read the contract.'),
        })
      } finally {
        setReading(false)
      }
    },
    [],
  )

  useEffect(() => {
    const timer = setTimeout(
      () => void loadRecord(SAMPLE_MODEL_ID, false),
      0,
    )
    return () => clearTimeout(timer)
  }, [loadRecord])

  function updateClaim(field: keyof ClaimForm, value: string) {
    setClaimForm((current) => ({ ...current, [field]: value }))
    setClaimErrors((current) => ({ ...current, [field]: undefined }))
  }
  function phaseHandler(action: TransactionState['action']) {
    return (
      phase: TransactionState['phase'],
      message: string,
      hash?: string,
    ) => {
      setTransaction({ phase, action, message, hash })
    }
  }
  function requireWallet(): boolean {
    if (wallet.address) return true
    setNotice({
      tone: 'error',
      message: 'Connect a wallet before submitting a transaction.',
    })
    return false
  }

  async function handleRegister() {
    const errors = validateClaim(claimForm)
    setClaimErrors(errors)
    if (hasErrors(errors) || !requireWallet()) return
    setNotice(null)
    try {
      await registerClaim(wallet.address!, claimForm, phaseHandler('register'))
      const modelId = claimForm.modelId.trim().toLowerCase()
      setInspectId(modelId)
      setNotice({
        tone: 'success',
        message: 'Claim registered. Anyone can now run an assessment.',
      })
      await loadRecord(modelId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'register',
        message: errorMessage(cause, 'Claim registration failed.'),
      })
    }
  }

  async function handleAssess() {
    const error = validateModelId(inspectId)
    setInspectError(error)
    if (error || !requireWallet()) return
    setNotice(null)
    try {
      await assessClaim(wallet.address!, inspectId, phaseHandler('assess'))
      setNotice({
        tone: 'success',
        message: 'Assessment finalized with a fresh on-chain verdict.',
      })
      await loadRecord(inspectId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'assess',
        message: errorMessage(cause, 'Assessment failed.'),
      })
    }
  }

  async function handleWithdraw() {
    if (!assessment || !requireWallet()) return
    setNotice(null)
    try {
      await withdrawClaim(
        wallet.address!,
        assessment.modelId,
        phaseHandler('withdraw'),
      )
      setNotice({
        tone: 'success',
        message: 'Claim withdrawn by the publisher; the verification gate is closed.',
      })
      await loadRecord(assessment.modelId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'withdraw',
        message: errorMessage(cause, 'Withdrawal failed.'),
      })
    }
  }

  const canWithdraw = Boolean(
    wallet.address &&
      assessment &&
      wallet.address.toLowerCase() === assessment.publisher.toLowerCase() &&
      assessment.state !== 2,
  )

  return (
    <div className="app-shell">
      <Header
        address={wallet.address}
        connecting={wallet.connecting}
        hasProvider={wallet.hasProvider}
        onConnect={wallet.connect}
        onDisconnect={wallet.disconnect}
      />
      {notice && (
        <div className={`notice notice-${notice.tone}`} role="status">
          {notice.tone === 'success' ? (
            <CheckCircle2 size={17} />
          ) : (
            <Info size={17} />
          )}
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}
      <main className="main-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">Evidence-backed benchmark verification</p>
            <h1>Eval Claim Console</h1>
            <p>
              Register a public benchmark claim and an independent evaluation
              source. GenLayer validators agree on whether each source supports
              the claimed score, and deterministic contract code applies the
              tolerance and returns a clear verdict.
            </p>
          </div>
          <div className="heading-meta">
            <span>
              <ShieldCheck size={16} /> Validator-read evidence
            </span>
            <span>
              <WalletCards size={16} /> Live verification gate
            </span>
          </div>
        </section>
        <TransactionBanner state={transaction} />
        <div className="workbench-grid">
          <ClaimPanel
            form={claimForm}
            errors={claimErrors}
            busy={busy}
            connected={Boolean(wallet.address)}
            onChange={updateClaim}
            onReset={() => {
              setClaimForm(NEW_CLAIM)
              setClaimErrors({})
            }}
            onSubmit={() => void handleRegister()}
          />
          <InspectPanel
            modelId={inspectId}
            error={inspectError}
            busy={busy}
            connected={Boolean(wallet.address)}
            onModelIdChange={(value) => {
              setInspectId(value)
              setInspectError(undefined)
            }}
            onRead={() => void loadRecord(inspectId)}
            onAssess={() => void handleAssess()}
            onSample={() => {
              setInspectId(SAMPLE_MODEL_ID)
              setClaimForm(SAMPLE_CLAIM)
              void loadRecord(SAMPLE_MODEL_ID)
            }}
          />
        </div>
        <AssessmentResult
          assessment={assessment}
          verified={verified}
          reading={reading}
          busy={busy}
          canWithdraw={canWithdraw}
          onWithdraw={() => void handleWithdraw()}
        />
        <section className="reference-band">
          <div className="reference-intro">
            <p className="eyebrow">Claim to verification gate</p>
            <h2>Two sources. Three clear outcomes.</h2>
            <p>
              Validators independently fetch the claim source and the
              independent evaluation, then agree on whether each supports the
              claimed score. Contract code, not an LLM, applies the tolerance
              and decision table.
            </p>
          </div>
          <div className="policy-list">
            <div>
              <span className="policy-dot clear" />
              <div>
                <strong>Verified</strong>
                <p>Both sources support the claimed score within tolerance.</p>
              </div>
            </div>
            <div>
              <span className="policy-dot review" />
              <div>
                <strong>Review required</strong>
                <p>The benchmark is absent or the sources conflict.</p>
              </div>
            </div>
            <div>
              <span className="policy-dot blocked" />
              <div>
                <strong>Rejected or withdrawn</strong>
                <p>Independent evidence contradicts the claim, or the publisher withdrew it.</p>
              </div>
            </div>
          </div>
          <div className="reference-links">
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">
              <GitBranch size={16} /> Console source
            </a>
            <a href={CONTRACT_SOURCE_URL} target="_blank" rel="noreferrer">
              <BookOpenCheck size={16} /> Contract &amp; tests
            </a>
            <a href={CONTRACT_URL} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> Deployed contract
            </a>
          </div>
        </section>
        <section className="sample-note">
          <span className="sample-live" />
          Live sample sources:{' '}
          <a href={SAMPLE_CLAIM_URL} target="_blank" rel="noreferrer">
            claim-source.md
          </a>
          <span aria-hidden="true">/</span>
          <a href={SAMPLE_EVIDENCE_URL} target="_blank" rel="noreferrer">
            independent-evidence.md
          </a>
        </section>
      </main>
      <footer className="app-footer">
        <span>
          <FileCheck2 size={13} /> Eval Claim Console
        </span>
        <span>
          <WalletCards size={13} /> Public reads - wallet-signed writes - gasless StudioNet
        </span>
      </footer>
    </div>
  )
}

export default App
