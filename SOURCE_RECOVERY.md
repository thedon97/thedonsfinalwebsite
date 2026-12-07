# Current production source recovery

Baseline: 425122a485018c72e5faa3c67c9dea523559aca3 (December 6, 2026).

The earlier repository snapshot shipped generated dist files while package.json referenced missing authoring files. Editable main.js and bootstrap.js were recovered from the exact current production bundles. static/ preserves 517 original deployment files with a SHA256 manifest. This recovers working source semantics, not original author formatting.

Run npm ci --ignore-scripts, then npm run validate. npm run typecheck currently validates JavaScript syntax; no TypeScript type analysis is claimed. npm run dev serves a protected local preview on port 4173. The build preserves all original assets and rejects changes to the approved homepage body. Root index.html allows isolated metadata edits.

Checkout changes require durable PostgreSQL storage and verified Stripe test-mode end-to-end checks before production. All automated payment/email tests use isolated mocks. An HTTP success or passing build is not payment, delivery or visual parity proof. No production promotion is part of this checkpoint. The branch needs a protected preview, real test payment/webhook/storage validation and owner-domain sender verification before promotion.

No environment values, customer records or private analytics are included.
