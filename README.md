# Eval Claim Console

A complete GenLayer application for evidence-backed AI benchmark verification.
A publisher registers a model ID, a claim source URL, an independent evidence
URL, a benchmark name, the claimed score in basis points, and a tolerance.
Anyone can run an assessment.

GenLayer validators independently fetch both sources and agree on a constrained
evidence record: whether the claim source supports the score, whether the
independent evidence supports it, whether the benchmark is present, and source
consistency. Deterministic contract code applies the policy and returns
`VERIFIED`, `REVIEW_REQUIRED`, or `REJECTED`.

## Contract

- Contract source: [`contracts/eval_claim_gate.py`](./contracts/eval_claim_gate.py)
- Direct-mode tests: [`tests/direct`](./tests/direct) (18 passed)
- Examples: [`examples/claim-source.md`](./examples/claim-source.md) and
  [`examples/independent-evidence.md`](./examples/independent-evidence.md)
- Deployed on GenLayer StudioNet:
  `0x6F720E0DA299b66dDD298A8e3188063A8b78f3Db` (Evaluation Claim Gate)

## Decision policy

| Condition | Decision |
| --- | --- |
| Benchmark absent or sources conflict | `REVIEW_REQUIRED` |
| Both sources support the claimed score | `VERIFIED` |
| Claim supports the score but independent evidence does not | `REJECTED` |
| The claim source itself does not support the score | `REVIEW_REQUIRED` |

`is_verified(model_id)` is the live signal for model marketplaces, procurement,
leaderboards, and agent registries. It returns false after the publisher
withdraws the claim.

## Contract interface

| Method | Type | Purpose |
| --- | --- | --- |
| `register_claim(model_id, claim_url, evidence_url, benchmark, claimed_score_bps, tolerance_bps)` | write | Register a claim and its evidence |
| `assess(model_id)` | write | Fetch both sources through validator consensus |
| `withdraw(model_id)` | write | Publisher-only withdrawal |
| `is_verified(model_id)` | view | Boolean signal for procurement or listing |
| `get_assessment(model_id)` | view | Full public assessment record |
| `policy_catalog()` | view | Expose the fixed decision codes |

## Live sample

`demo-model-v1` was assessed on StudioNet with `claimed_score_bps = 8000`,
`tolerance_bps = 50`, `benchmark = MMLU`, and decided `VERIFIED`:
`claim_supported=true`, `evidence_supported=true`, `benchmark_present=true`,
`source_consistency=consistent`, `is_verified=true`. The full record and
transactions are in [`evidence/live.json`](./evidence/live.json).

## Local development

```bash
python -m pytest tests/direct -q
genvm-lint contracts/eval_claim_gate.py
npm install
npm run check
npm run dev
```

## Portal submission

See [`SUBMISSION.md`](./SUBMISSION.md) for the Portal-ready description and
verification steps.
