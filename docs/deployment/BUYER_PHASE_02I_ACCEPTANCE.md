# Buyer Phase 02I — release acceptance gate

## Evidence, 2026-12-05

- Vercel commit 2a90cec reached READY; build is not end-to-end acceptance.
- Vercel metadata inventory showed missing DATABASE_URL, DIRECT_URL, APP_BASE_URL, AUTH_RECOVERY_SECRET, SMART_HUB_PRODUCTION_SUPABASE_REF and Paystack configuration. No secret values were inspected.
- Production signup and real-money payments must remain disabled until acceptance. Do not bypass runtime database project pinning.
- No GitHub push workflow runs were returned for 2a90cec. The CI push trigger previously excluded main.
- Do not reuse production database credentials in preview. Do not migrate production without reviewed backup, inventory and authorization.
- Existing tests include static source contracts, not proof of real commerce. Run the complete CI suite; review obsolete text assertions without weakening security assertions.

## Mandatory acceptance matrix (all initially NOT RUN unless separate evidence is attached)

| ID | Scenario | Expected |
|---|---|---|
| A01 | Staging Supabase identity and TLS | Project pin, runtime and migration URLs match isolated staging |
| A02 | Schema inventory, migrations, RLS | Reviewed checksums and restricted direct Data API |
| A03 | Signup, confirmed email, login, recovery, sign out | Authenticated account persists, unauthorized sessions rejected |
| A04 | Buyer A vs Buyer B, farmer, editor, viewer | Cross-organization reads/writes denied; owner-only finance |
| B01 | Business profile create/update | Persist after new session; verified profile lock |
| B02 | Address and specification create/update/delete | Org-scoped records persist; foreign IDs denied |
| B03 | Catalogue, filters, images, detail navigation | Correct published products and no external account links |
| B04 | Multi-item draft save/edit/cancel | Data persists; stale versions rejected; unsubmitted drafts private |
| B05 | Submit/retry/clarification/resubmit | One request, assigned reviewer receives notification |
| B06 | Verified supply matching and approval | Farmer response and independent admin approval required |
| B07 | Issue/accept/decline/expire quote | Only approved revision visible; expiry and permissions enforced |
| B08 | Convert accepted quote into order | Valid reservations, no duplicate allocation |
| P01 | Paystack test success and callback | Exact reference, payer, currency and minor units verified |
| P02 | Failed, abandoned and resumed checkout | No duplicate successful charge; existing attempt retained |
| P03 | Invalid signature, mismatch, late and replayed webhook | No false credit; review state, audit and idempotency |
| P04 | Receipt and refund review | Receipt only on verified paid state; no automatic refund |
| L01 | Dispatch, arrival, partial receipt and discrepancy | Buyer receipt distinct from carrier arrival; evidence scoped |
| N01 | Notification events, read count and preferences | Account scoped, durable events and actual read state |
| N02 | Support case, reply, resolve/reopen | Actual persistence, staff MFA, private notes invisible |
| U01 | Desktop/mobile, keyboard, focus, errors, empty states | Accessible controls; no horizontal page overflow |
| U02 | Network interruption and refresh | No false success; persisted records reload |
| U03 | Profile photo | Not implemented: requires private storage policy and authorization |
| R01 | CI, staging acceptance, runtime monitoring | Green results with exact commit and evidence before promotion |

## Release decision

BLOCKED until configuration, CI, and authenticated staging acceptance are evidenced. No real payment, production migration, or public signup activation performed. Preview session data is not production data. Use test-mode Paystack in isolated staging and approved test identities. Farmer UI work does not satisfy this gate.
