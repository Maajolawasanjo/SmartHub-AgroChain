# SmartHub Agrochain — Master execution roadmap

Baseline: 2026-12-07 (WAT). Living checklist; update in the same PR/commit as each verified change. MP identifiers are master tracking IDs and do not replace historical development phase IDs.

## Current baseline

- [x] GitHub repository connected.
- [x] Single new Vercel project created; production domain verified: https://smarthub-agrochain-ten.vercel.app/
- [x] Production deployment READY at fd53b667754afe9c9f797678c07afe39d85498c6 at baseline.
- [x] 18 environment variable names imported as sensitive (production and preview; values not independently verified).
- [x] Supabase management access to project jlhkwbmtiwrxdczbvfzu; ACTIVE_HEALTHY.
- [x] Read-only SQL query passed through Supabase management connection.
- [ ] Vercel runtime and migration connections independently verified.
- [ ] Database initialized: baseline query found zero public tables and no Prisma migration history.
- [ ] Remaining environment, auth, storage and external provider configuration complete.

## Historical work and open gaps

| Phase | Scope | Baseline status |
|---|---|---|
| 03A | Farmer dashboard and real metrics | Merged; runtime pending |
| 03B | Farm registration and verification | Merged; runtime pending |
| 03C | Crop and production records | Merged; migration/runtime pending |
| 03D | Supply declarations and approvals | Merged; runtime pending |
| 03E | Opportunities and quotations | Base and extension merged; verification pending |
| 03E extension | Multi-farmer sourcing, counteroffers, invitation lifecycle, quote withdrawal/revision, order trace, partial delivery recovery | Branch phase-03e-gap-closure, head f565e1f177165af7aeb5f474dfc257702ccfeed0 at baseline; merged via PR #76; runtime not verified |
| Open | Unrecovered loss/refund, post-order supplier substitution | Implementation and policy pending |
| Open | Authenticated multi-role tests, full build, migrations, payments and payouts | Pending |

Existing detailed gap register: [MASTER_GAP_REGISTER.md on gap-closure branch](https://github.com/Maajolawasanjo/SmartHub-AgroChain/blob/phase-03e-gap-closure/docs/development/MASTER_GAP_REGISTER.md). Preserve GAP-001 through GAP-016 and reconcile additional historical phases as audited. Baseline does not claim a full historical audit.

## Execution sequence

MP-01 and MP-00 first (in parallel where safe), then MP-02 and MP-03, then MP-04 through MP-08, then MP-09 through MP-13, then MP-14 through MP-16. Financial policy-dependent tasks may be tracked as blocked without preventing safe core tests. Never bypass migration/release guards.

## Phase index

| ID | Scope | Status |
|---|---|---|
| [MP-00](#mp-00-close-unfinished-development-work) | Close unfinished development work | Merged extension; regression recovery open |
| [MP-01](#mp-01-infrastructure-and-security) | Infrastructure and security | Partially complete |
| [MP-02](#mp-02-database-initialization) | Database initialization | Open / verification pending |
| [MP-03](#mp-03-authentication-and-account-management) | Authentication and account management | Open / verification pending |
| [MP-04](#mp-04-super-admin-workspace) | Super Admin workspace | Open / verification pending |
| [MP-05](#mp-05-operations-workspace) | Operations workspace | Open / verification pending |
| [MP-06](#mp-06-farmer-workspace) | Farmer workspace | Open / verification pending |
| [MP-07](#mp-07-field-agent-workspace) | Field Agent workspace | Open / verification pending |
| [MP-08](#mp-08-buyer-workspace) | Buyer workspace | Open / verification pending |
| [MP-09](#mp-09-crossworkspace-procurement) | Cross-workspace procurement | Open / verification pending |
| [MP-10](#mp-10-orders-and-inventory) | Orders and inventory | Open / verification pending |
| [MP-11](#mp-11-payments-and-refunds) | Payments and refunds | Open / verification pending |
| [MP-12](#mp-12-logistics-and-fulfilment) | Logistics and fulfilment | Open / verification pending |
| [MP-13](#mp-13-settlements-and-supplier-payouts) | Settlements and supplier payouts | Open / verification pending |
| [MP-14](#mp-14-systemwide-services-and-integrations) | System-wide services and integrations | Open / verification pending |
| [MP-15](#mp-15-security-performance-and-testing) | Security, performance and testing | Open / verification pending |
| [MP-16](#mp-16-production-deployment-and-acceptance) | Production deployment and acceptance | Open / verification pending |

## Detailed checklists

### MP-00: Close unfinished development work

- [ ] Review phase-03e-gap-closure
- [ ] Validate multi-farmer sourcing, counteroffers, alternative candidates, invitation expiry and closure
- [ ] Validate quotation withdrawal/revision and order traceability
- [ ] Validate partial receipts and recovered-original-goods workflow
- [ ] Implement approved post-order supplier substitution
- [ ] Implement approved unrecovered loss/refund workflow
- [ ] Update regression tests and gap register
- [ ] Run checks and merge approved changes

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-01: Infrastructure and security

- [x] Verify Vercel environment names and targets (initial import: production and preview; isolation remains open)
- [x] Configure APP_BASE_URL, PRODUCTION_BASE_URL and production Supabase ref
- [ ] Generate and securely store recovery, contact and bank encryption keys
- [ ] Rotate exposed credentials
- [ ] Isolate staging and preview from production
- [ ] Verify runtime and migration connection strings independently
- [ ] Configure protected release workflows

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-02: Database initialization

- [ ] Review all migration files and schema
- [ ] Run schema, type and regression checks
- [ ] Establish backup/restore evidence and approval
- [ ] Apply migrations using Prisma release workflow
- [ ] Verify migration history, tables, relationships, indexes, constraints and RLS
- [ ] Verify private field and shipment evidence buckets
- [ ] Seed approved commodity catalogue
- [ ] Test Vercel runtime persistence

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-03: Authentication and account management

- [ ] Configure Supabase site URL, redirect allowlist and email provider
- [ ] Provision Super Admin securely
- [ ] Test controlled staff invitations
- [ ] Enable approved farmer/buyer registration
- [ ] Test email verification, login, logout and session persistence
- [ ] Test password recovery/reset
- [ ] Test profiles, suspension/reactivation and privileged MFA
- [ ] Test role authorization and cross-account isolation

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-04: Super Admin workspace

- [ ] Verify real dashboard metrics
- [ ] Test staff/user and role management
- [ ] Test product/commodity CRUD
- [ ] Test farmer verification oversight
- [ ] Test procurement/quotation approval
- [ ] Test financial oversight, disputes and independent payout approval
- [ ] Test audit logs and governance

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-05: Operations workspace

- [ ] Verify dashboard metrics
- [ ] Test onboarding review, agent assignment and farm verification
- [ ] Test supply approval/rejection and inventory monitoring
- [ ] Test buyer request review and supplier matching
- [ ] Test quotation preparation and order coordination
- [ ] Test shipment coordination and exception/dispute handling

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-06: Farmer workspace

- [ ] Verify real dashboard metrics (03A)
- [ ] Test farm CRUD and verification (03B)
- [ ] Test crops, cultivation and harvest records (03C)
- [ ] Test supply declarations, review and withdrawal (03D)
- [ ] Test inventory and opportunities, accept/decline/counteroffer (03E)
- [ ] Test order participation and delivery tracking
- [ ] Test earnings, settlements and bank accounts
- [ ] Test notifications and settings

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-07: Field Agent workspace

- [ ] Test assigned verification tasks and scheduling
- [ ] Test farmer/farm information access
- [ ] Test private GPS, inspection checklist and evidence uploads
- [ ] Test recommendations, progress and history
- [ ] Test Operations feedback and notifications

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-08: Buyer workspace

- [ ] Verify dashboard and commodity catalogue
- [ ] Test request create/read/edit/delete where allowed and history
- [ ] Test quotations and acceptance/rejection
- [ ] Test order management and payment initiation
- [ ] Test transaction history and delivery tracking
- [ ] Test receipt confirmation and disputes
- [ ] Test notifications and profile/settings

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-09: Cross-workspace procurement

- [ ] Test buyer request to Operations review
- [ ] Test matching to farmer invitation and response
- [ ] Test multi-supplier quotation preparation and Super Admin approval
- [ ] Test buyer acceptance to order conversion and farmer obligation
- [ ] Verify all transitions persist, notify and audit
- [ ] Test rejection, withdrawal, expiry, revision and authorization

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-10: Orders and inventory

- [ ] Test order creation and lines with multiple suppliers
- [ ] Test stock reservations, deductions and availability
- [ ] Test concurrency and prevention of overselling
- [ ] Test cancellation and reservation release
- [ ] Implement/test approved supplier replacement
- [ ] Test partial fulfilment and inventory reconciliation

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-11: Payments and refunds

- [ ] Configure Paystack test merchant and webhook
- [ ] Test checkout, references and server verification
- [ ] Test webhook signatures, idempotency and duplicate prevention
- [ ] Test failure, delay and recovery
- [ ] Implement/test full and partial refunds and reconciliation
- [ ] Verify transaction history
- [ ] Enable live payments only after approval and provider-backed staging tests

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-12: Logistics and fulfilment

- [ ] Test shipment creation, pickup scheduling and proof
- [ ] Test tracking, delivery evidence and receipt confirmation
- [ ] Test partial deliveries, shortages and damaged/missing goods
- [ ] Test disputes, recovered goods and replacement shipments
- [ ] Test approved unrecovered loss handling and final fulfilment

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-13: Settlements and supplier payouts

- [ ] Test bank identity verification and encrypted records
- [ ] Test earnings, commission, fees and obligations
- [ ] Test settlement eligibility and independent approval
- [ ] Test Paystack transfer, failure and reconciliation
- [ ] Test statements and financial audits
- [ ] Enable payouts only after policy, provider eligibility and staging transfer approval

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-14: System-wide services and integrations

- [ ] Test notification read/unread and transactional email
- [ ] Configure and test Turnstile and contact form
- [ ] Review legal/privacy pages
- [ ] Test search, filtering, pagination and uploads
- [ ] Verify shared components, loading/empty/error states
- [ ] Verify responsiveness and smooth sidebar animation across roles

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-15: Security, performance and testing

- [ ] Run full npm check and production build
- [ ] Add/run authenticated multi-role integration and end-to-end regression tests
- [ ] Test role isolation, input validation, rate limiting and upload security
- [ ] Test database transactions and concurrency
- [ ] Review query performance, accessibility and responsiveness
- [ ] Resolve all discovered defects

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.

### MP-16: Production deployment and acceptance

- [ ] Verify approved changes merged and migrations synchronized
- [ ] Verify deployment, runtime connectivity and all five workspaces
- [ ] Complete business workflow tests and resolve defects
- [ ] Document administrator operations and configuration
- [ ] Obtain user visual/usability acceptance
- [ ] Obtain final business and production release approval

**Exit gate:** Applicable checklist items verified, evidence recorded, blockers resolved or explicitly tracked; no phase marked complete with outstanding required items.


## Completion rules

- No mock metrics, fake successful payments or UI-only completion claims.
- Functional CRUD must persist real data, enforce ownership and permissions, and handle errors.
- Test both sides of each role transition, including notifications and audit records.
- Preserve approved visual design: solid colors, prominent headings, no em dashes in UI copy, consistent dashboard navigation and smooth shared sidebar indicator.
- Keep secrets out of GitHub and logs; separate production and staging credentials. Never enable migration approvals by default.
- Keep public signup, contact, live payment and payouts disabled until their respective security, business and provider gates are met.
- Run repository checks (npm run check, npm run build), then approved migration and authenticated integration tests as applicable.
- Track implementation, source checks, merge, migration, deployment and runtime verification separately. A successful build is not proof of backend functionality.
- Merge approved changes into main and verify deployed commit. Do not declare completion solely because code exists.
- Add new gaps as discovered, reconcile historical phase documents, and do not silently drop items.

## Ownership and external blockers

Implementation, repository changes, schema, tests and verification: development workflow. User/business owner: credential rotation, secure credential entry or authorization where required, isolated staging resources, Paystack merchant/transfer eligibility, SMTP and Turnstile configuration, approved refunds/losses/substitution/fee policies, final UI/usability and production approval. Never store credentials in this document.

## Evidence log (append after each work session)

| Date | Phase / gap | Change or finding | Commit / deployment / test evidence | Status / next action |
|---|---|---|---|---|
| 2026-12-07 | MP-01 | Supabase management SQL passed; empty public schema | Project jlhkwbmtiwrxdczbvfzu; Vercel READY baseline above | Verify runtime credentials, configure remaining variables and prepare approved migrations |
| 2026-12-07 | MP-00 | Existing gap register reviewed | phase-03e-gap-closure baseline head above | Validate unmerged changes and resolve open gaps |

| 2026-12-07 | MP-01 | Added production-only APP_BASE_URL, PRODUCTION_BASE_URL and SMART_HUB_PRODUCTION_SUPABASE_REF in Vercel | Vercel create response: 3 created, 0 failed | Redeploy and verify runtime; internal keys and preview isolation remain open |
| 2026-12-07 | MP-02 | Reviewed migration safety gate and production preflight | scripts/release/require-migration-url.mjs and check-production-preflight.mjs | Requires target-specific approval and backup/restore evidence; no migration executed |

| 2026-12-07 | MP-01 | Restricted DATABASE_URL, DIRECT_URL and SUPABASE_SECRET_KEY to production for future deployments | Vercel settings updated and re-read | Existing preview deployments and credential rotation still require review; isolated staging not yet provisioned |
| 2026-12-07 | MP-00 | Compared gap-closure branch against main | 25 ahead, 2 behind at b0ad814; 19 changed files including 2 migrations | Review and test before merge; preserve roadmap commits |
| 2026-12-07 | MP-01 | Confirmed production build READY after base URL configuration | b0ad814 / dpl_6qASdzPVAvnqdb6piC4GHcjS3j9v | Runtime SQL still unverified |

| 2026-12-07 | MP-00 | Merged 25 outstanding procurement and recovery commits via PR #76; master roadmap and gap register preserved | fe9c7c5ed87a67f67bc2b3d9c58d31bd0cef4bc7 | Full checks, migrations and runtime tests pending; unrecovered loss/refunds and post-order substitution still open |

| 2026-12-07 | MP-14 | Full frontend name and stacked footer merged | cef7bfe, b6ed4d7 | Footer deployment blocked by Vercel daily quota; visual QA pending |
| 2026-12-07 | MP-02 / MP-15 | CI audit: 425/464 tests passed; Prisma generation/validation, TypeScript, syntax and disposable PostgreSQL migration/role denial job passed | Actions run 47820431575 | 39 regression failures; build/browser steps skipped |
| 2026-12-07 | MP-02 | Updated migration inventory expectations to 20 and settlement guard assertion to retain unresolved issue denial | mp02-regression-recovery | Rerun required; production migrations not applied |

## Next action

MP-01: finish safe environment configuration and isolate preview; MP-00: validate merged procurement work and close remaining policy-dependent gaps. Prepare migration plan and approval evidence before MP-02. No database write or financial activation is authorized by this roadmap alone.
