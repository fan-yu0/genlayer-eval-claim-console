# Portal submission — Eval Claim Console

## Category

Builder -> Projects

## Contribution date

2026-12-15

## Title

Eval Claim Console

## One-line summary

A live GenLayer console for evidence-backed AI benchmark claim verification.

## Description (under 1,000 characters)

Eval Claim Console is a complete GenLayer application for verifying public AI
benchmark claims. A publisher registers a model ID, a claim source URL, an
independent evidence URL, a benchmark name, the claimed score in basis points,
and a tolerance. Anyone can run an assessment. Validators independently fetch
both sources and agree on a constrained record of whether each source supports
the claimed score, whether the benchmark is present, and source consistency.
Deterministic contract code returns VERIFIED, REVIEW_REQUIRED, or REJECTED.
is_verified() is a live signal for marketplaces, procurement, leaderboards,
and agent registries, and returns false after the publisher withdraws the
claim. The console handles wallet connection, StudioNet switching, transaction
finalization, execution-result checks, and fresh public reads without a wallet.
The repository is self-contained with contract source, 18 direct-mode tests,
frontend tests, examples, and GitHub Pages deployment.

## Steps

1. Open the live console and inspect the sample without connecting a wallet.
2. Connect any EIP-1193 wallet, register a unique model claim with both public
   sources, a benchmark, a claimed score, and a tolerance.
3. Run adjudication and inspect the on-chain verdict and verification gate.

## Expected result

The live sample shows VERIFIED, claim_supported true, evidence_supported true,
benchmark_present true, source_consistency consistent, and is_verified true. A
new claim can be registered and assessed on gasless StudioNet.

## Links

- Website: https://fan-yu0.github.io/genlayer-eval-claim-console/
- Repository: https://github.com/Fan-Yu0/genlayer-eval-claim-console
- Contract: https://explorer-studio.genlayer.com/address/0x6F720E0DA299b66dDD298A8e3188063A8b78f3Db
- Contract source: https://github.com/Fan-Yu0/genlayer-eval-claim-console/blob/master/contracts/eval_claim_gate.py
- Contract tests: https://github.com/Fan-Yu0/genlayer-eval-claim-console/tree/master/tests/direct

## Submission status

- Contract tests: `python -m pytest tests/direct -q` -> 18 passed.
- `genvm-lint contracts/eval_claim_gate.py` -> passed.
- Frontend check: `npm run check` -> lint clean, 16 tests passed, build OK.
