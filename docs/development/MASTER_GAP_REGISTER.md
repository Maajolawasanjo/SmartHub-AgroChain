# SmartHub Agrochain gap register

Status: code added means committed, not runtime verified. Update this register with each phase.

| ID | Scope | Status |
|---|---|---|
| GAP-001 | Multi-farmer sourcing | Code added |
| GAP-002 | Smaller quantity counteroffers | Code added |
| GAP-003 | Invitation closure | Code added |
| GAP-004 | Response deadline | Code added |
| GAP-005 | Expiry enforcement and manual closure | Code added |
| GAP-006 | Alternative supplier before order conversion | Code added |
| GAP-007 | Opportunity to order trace | Code added |
| GAP-008 | Split shipment and partial receipt | Existing; recovery code added |
| GAP-009 | Alternative candidate selection | Code added |
| GAP-010 | Authenticated multi-role integration tests | Open |
| GAP-011 | Database migration execution | Infrastructure pending |
| GAP-012 | Payment and payout verification | Infrastructure pending |
| GAP-013 | Full build and deployment verification | Open |
| GAP-014 | Withdrawal and revision of unconverted quote | Code added |
| GAP-015 | Recovered original reserved goods | Code added; unrecovered loss/refund and post-order substitution remain open |
| GAP-016 | Order creation/release notifications | Code added |

No accepted quote may be changed in place; withdrawal before order creation requires renewed approval and buyer acceptance. Recovery requires Super Admin review and unused evidence of physically recovered original goods. Do not release or invent missing stock. Unrecovered losses and post-order supplier substitutions need approved financial and custody policy. New migrations: 20261207010000_procurement_split_and_lifecycle and 20261207020000_delivery_resolution. Run full checks before migration/deployment, then authenticated multi-role QA.
