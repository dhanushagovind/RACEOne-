# Graph Report - /Users/junioralive/race-caps  (2026-04-25)

## Corpus Check
- 101 files · ~79,414 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 249 nodes · 202 edges · 88 communities detected
- Extraction: 88% EXTRACTED · 10% INFERRED · 2% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 67|Community 67]]
- [[_COMMUNITY_Community 68|Community 68]]
- [[_COMMUNITY_Community 69|Community 69]]
- [[_COMMUNITY_Community 70|Community 70]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 73|Community 73]]
- [[_COMMUNITY_Community 74|Community 74]]
- [[_COMMUNITY_Community 75|Community 75]]
- [[_COMMUNITY_Community 76|Community 76]]
- [[_COMMUNITY_Community 77|Community 77]]
- [[_COMMUNITY_Community 78|Community 78]]
- [[_COMMUNITY_Community 79|Community 79]]
- [[_COMMUNITY_Community 80|Community 80]]
- [[_COMMUNITY_Community 81|Community 81]]
- [[_COMMUNITY_Community 82|Community 82]]
- [[_COMMUNITY_Community 83|Community 83]]
- [[_COMMUNITY_Community 84|Community 84]]
- [[_COMMUNITY_Community 85|Community 85]]
- [[_COMMUNITY_Community 86|Community 86]]
- [[_COMMUNITY_Community 87|Community 87]]

## God Nodes (most connected - your core abstractions)
1. `GET()` - 15 edges
2. `POST()` - 15 edges
3. `parseCsvContent Function` - 5 edges
4. `REVA RACE Logo Mark` - 5 edges
5. `Duotone Orange-Gray Palette` - 5 edges
6. `sendMessage()` - 4 edges
7. `fetchBatch()` - 4 edges
8. `fetchCoupons()` - 4 edges
9. `parseTags()` - 4 edges
10. `handleCapstone2Submission()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `parseCsvLike()`  [EXTRACTED]
  src/app/api/batches/route.ts → /Users/junioralive/race-caps/src/app/api/capstone1/submission/route.ts
- `POST()` --calls--> `GET()`  [EXTRACTED]
  src/app/api/batches/route.ts → /Users/junioralive/race-caps/src/app/api/batches/[id]/route.ts
- `POST()` --calls--> `handleCapstone2Submission()`  [EXTRACTED]
  src/app/api/batches/route.ts → /Users/junioralive/race-caps/src/app/api/capstone1/submission/route.ts
- `POST()` --calls--> `saveFile()`  [EXTRACTED]
  src/app/api/batches/route.ts → /Users/junioralive/race-caps/src/app/api/capstone1/submission/route.ts
- `PUT()` --calls--> `parseTags()`  [EXTRACTED]
  /Users/junioralive/race-caps/src/app/api/batches/[id]/route.ts → src/app/api/admin/explore/projects/[id]/route.ts

## Hyperedges (group relationships)
- **Logo Composition System** — logo_icon_primary_mark, logo_icon_top_star_outline, logo_icon_bottom_star_outline, logo_icon_wordmark_reva, logo_icon_wordmark_race [EXTRACTED 1.00]
- **Coupon Distribution UI Flow** — distributecouponmodal_distribute_coupon_modal_component, couponcode_coupon_code_component, toast_use_toast_hook, button_button_component, modal_modal_component [INFERRED 0.84]
- **Session Authentication And Authorization Pipeline** — auth_create_session_token_function, auth_set_session_cookie_function, auth_get_session_function, auth_verify_session_token_function, auth_require_auth_function, auth_require_admin_function [EXTRACTED 0.93]
- **Coupon Data Protection Pattern** — encryption_encrypt_coupon_function, encryption_hash_coupon_for_search_function, audit_log_action_function, db_prisma_singleton [INFERRED 0.78]
- **hyperedge:capstone_admin_review_cycle** — file:src/app/api/admin/capstone1/submissions/route.ts, file:src/app/api/admin/capstone1/submissions/[id]/route.ts, file:src/app/api/admin/capstone1/submissions/[id]/decision/route.ts, file:src/app/api/admin/capstone1/submissions/[id]/milestones/route.ts, file:src/app/api/admin/capstone1/submissions/[id]/workflow/route.ts, entity:prisma_capstone_submission, entity:prisma_capstone_review_comment, entity:capstone_phase_machine [EXTRACTED 0.96]
- **hyperedge:auth_session_lifecycle** — file:src/app/api/auth/login/route.ts, file:src/app/api/auth/logout/route.ts, file:src/app/api/auth/me/route.ts, file:src/middleware.ts, file:src/app/dashboard/page.tsx, entity:auth_session, entity:csrf_token, entity:login_rate_limit [EXTRACTED 0.95]
- **hyperedge:batch_management_surface** — file:src/app/api/batches/route.ts, file:src/app/api/batches/[id]/route.ts, file:src/app/api/caps/batches/route.ts, file:src/app/api/caps/students/route.ts, file:src/app/api/caps/students/assign/route.ts, entity:prisma_batch, entity:prisma_user, entity:batch_assignment [INFERRED 0.86]
- **Student phase experience and CAPSTONE 2 availability are derived from CAPSTONE 1 review outcome and milestones.** — ui_explore_page, api_capstone_submission, concept_capstone2_unlock_rule, concept_capstone_pipeline [EXTRACTED 0.91]
- **Batch detail page orchestrates coupon ingestion, lifecycle transitions, optional email delivery, and CSV export.** — ui_batch_detail_page, api_import_csv, api_coupons_list, api_coupon_actions, api_coupon_bulk_actions, api_coupon_email, api_export_coupons, concept_coupon_lifecycle [EXTRACTED 0.97]
- **Explore data comes from admin-managed DB rows when available, otherwise from static curated defaults.** — ui_explore_page, api_explore_projects, concept_race_curated_projects, concept_explore_default_fallback [EXTRACTED 0.96]
- **Coupon codes are encrypted at ingest and decrypted only for outbound contexts (email/export).** — api_import_csv, api_coupons_list, api_coupon_email, api_export_coupons, concept_coupon_code_encryption_boundary [EXTRACTED 0.95]
- **Batch list page targets `/api/caps/batches` while related pages use `/api/batches/*`, suggesting either intentional split or possible inconsistency.** — ui_batches_page, api_caps_batches, api_batches, ui_batch_detail_page [INFERRED 0.57]
- **h1** — page:dashboard/reviews, page:dashboard/reviews/[id], state:capstone_lifecycle, api:/api/admin/capstone1/submissions/{id}/decision, api:/api/admin/capstone1/submissions/{id}/workflow, api:/api/admin/capstone1/submissions/{id}/milestones [INFERRED 0.97]
- **h2** — page:login, api:/api/auth/login, api:/api/auth/logout, state:single_session_login_constraint [INFERRED 0.96]
- **h3** — page:dashboard/students/[id], api:/api/students/{id}, api:/api/coupons/{id}/actions, api:/api/coupons/{id}/email, state:coupon_fsm [INFERRED 0.95]

## Communities

### Community 0 - "Community 0"
Cohesion: 0.1
Nodes (9): buildPipeline(), DELETE(), GET(), handleCapstone2Submission(), parseCsvLike(), parseTags(), POST(), PUT() (+1 more)

### Community 1 - "Community 1"
Cohesion: 0.29
Nodes (5): fetchBatch(), fetchCoupons(), handleBulkAction(), handleCouponAction(), handleDistribute()

### Community 2 - "Community 2"
Cohesion: 0.18
Nodes (6): Capstone stage gatekeeping, External streaming LLM endpoint, Hardcoded credentials/secrets, RATE_LIMIT_MAX_ATTEMPTS, In-memory rate limit store, RATE_LIMIT_WINDOW_MINUTES

### Community 3 - "Community 3"
Cohesion: 0.22
Nodes (10): Button Component, CouponCode Component, DistributeCouponModal Component, getSmtpConfig Function, sendCouponEmail Function, ConfirmModal Component, Modal Component, ToastContainer Component (+2 more)

### Community 4 - "Community 4"
Cohesion: 0.31
Nodes (4): handleComposerKeyDown(), handleSend(), resizeComposer(), sendMessage()

### Community 5 - "Community 5"
Cohesion: 0.28
Nodes (3): fetchSubmission(), submitCap1(), submitCap2()

### Community 6 - "Community 6"
Cohesion: 0.25
Nodes (9): getAuditLogs Function, getEntityAuditLogs Function, logAction Function, sanitizeMetadata Function, Prisma Singleton Client, Coupon Encryption Tradeoffs Rationale, decryptCoupon Function, encryptCoupon Function (+1 more)

### Community 7 - "Community 7"
Cohesion: 0.46
Nodes (8): Bottom Star Outline (Gray), Duotone Orange-Gray Palette, High-Contrast Readability Intent, REVA RACE Logo Mark, Racing Brand Identity, Top Star Outline (Orange), Wordmark 'RACE', Wordmark 'REVA'

### Community 8 - "Community 8"
Cohesion: 0.47
Nodes (3): decideCap1(), fetchDetail(), saveWorkflow()

### Community 9 - "Community 9"
Cohesion: 0.47
Nodes (3): fetchSubmission(), submitCap1(), submitCap2()

### Community 10 - "Community 10"
Cohesion: 0.4
Nodes (6): formatImportResult Function, parseCsvContent Function, parseDate Function, parseFeeValue Function, CSV Required Columns Schema, validateHeaders Function

### Community 11 - "Community 11"
Cohesion: 0.33
Nodes (6): createSessionToken Function, getSession Function, requireAdmin Function, requireAuth Function, setSessionCookie Function, verifySessionToken Function

### Community 12 - "Community 12"
Cohesion: 0.5
Nodes (0): 

### Community 13 - "Community 13"
Cohesion: 0.5
Nodes (0): 

### Community 14 - "Community 14"
Cohesion: 0.5
Nodes (4): detectAssetKind Function, Capstone File Rules, parseCapstoneAssets Function, validateAssetFile Function

### Community 15 - "Community 15"
Cohesion: 0.67
Nodes (2): Browser runtime APIs, CSV export pipeline

### Community 16 - "Community 16"
Cohesion: 0.5
Nodes (4): generateCsrfToken Function, getCsrfToken Function, setCsrfCookie Function, verifyCsrfToken Function

### Community 17 - "Community 17"
Cohesion: 0.67
Nodes (1): Primary orange design tokens

### Community 18 - "Community 18"
Cohesion: 0.67
Nodes (2): src/app/layout.tsx, Toast notification system

### Community 19 - "Community 19"
Cohesion: 0.67
Nodes (3): User Management, SettingsPage, Only admins can manage users

### Community 20 - "Community 20"
Cohesion: 1.0
Nodes (2): fetchBatches(), handleCreate()

### Community 21 - "Community 21"
Cohesion: 0.67
Nodes (3): DataTable Component, Pagination Component, Tabs Component

### Community 22 - "Community 22"
Cohesion: 0.67
Nodes (0): 

### Community 23 - "Community 23"
Cohesion: 0.67
Nodes (3): Default Capstone 1 Milestones, parseMilestones Function, areMilestonesComplete Function

### Community 24 - "Community 24"
Cohesion: 1.0
Nodes (3): Curated RACE Projects Catalog, RACE Domains List, getCuratedProjectByTitle Function

### Community 25 - "Community 25"
Cohesion: 1.0
Nodes (1): CORS headers for /api/*

### Community 26 - "Community 26"
Cohesion: 1.0
Nodes (0): 

### Community 27 - "Community 27"
Cohesion: 1.0
Nodes (0): 

### Community 28 - "Community 28"
Cohesion: 1.0
Nodes (2): Session token auth check, src/app/page.tsx

### Community 29 - "Community 29"
Cohesion: 1.0
Nodes (0): 

### Community 30 - "Community 30"
Cohesion: 1.0
Nodes (0): 

### Community 31 - "Community 31"
Cohesion: 1.0
Nodes (0): 

### Community 32 - "Community 32"
Cohesion: 1.0
Nodes (0): 

### Community 33 - "Community 33"
Cohesion: 1.0
Nodes (0): 

### Community 34 - "Community 34"
Cohesion: 1.0
Nodes (0): 

### Community 35 - "Community 35"
Cohesion: 1.0
Nodes (0): 

### Community 36 - "Community 36"
Cohesion: 1.0
Nodes (0): 

### Community 37 - "Community 37"
Cohesion: 1.0
Nodes (2): User Delete API, User Admin API

### Community 38 - "Community 38"
Cohesion: 1.0
Nodes (2): LoginPage, ALREADY_AUTHENTICATED requires logout before re-login

### Community 39 - "Community 39"
Cohesion: 1.0
Nodes (2): Card Component, StatsCard Component

### Community 40 - "Community 40"
Cohesion: 1.0
Nodes (2): Input Component, SearchInput Component

### Community 41 - "Community 41"
Cohesion: 1.0
Nodes (0): 

### Community 42 - "Community 42"
Cohesion: 1.0
Nodes (0): 

### Community 43 - "Community 43"
Cohesion: 1.0
Nodes (0): 

### Community 44 - "Community 44"
Cohesion: 1.0
Nodes (0): 

### Community 45 - "Community 45"
Cohesion: 1.0
Nodes (0): 

### Community 46 - "Community 46"
Cohesion: 1.0
Nodes (0): 

### Community 47 - "Community 47"
Cohesion: 1.0
Nodes (1): Coupon Status FSM

### Community 48 - "Community 48"
Cohesion: 1.0
Nodes (1): RiaRedirectPage

### Community 49 - "Community 49"
Cohesion: 1.0
Nodes (1): Dashboard RIA Route

### Community 50 - "Community 50"
Cohesion: 1.0
Nodes (1): Password Change

### Community 51 - "Community 51"
Cohesion: 1.0
Nodes (1): User Deletion

### Community 52 - "Community 52"
Cohesion: 1.0
Nodes (0): 

### Community 53 - "Community 53"
Cohesion: 1.0
Nodes (0): 

### Community 54 - "Community 54"
Cohesion: 1.0
Nodes (1): Legacy Activity Redirect

### Community 55 - "Community 55"
Cohesion: 1.0
Nodes (1): Explore Dashboard Page

### Community 56 - "Community 56"
Cohesion: 1.0
Nodes (1): Admin Explore Projects API

### Community 57 - "Community 57"
Cohesion: 1.0
Nodes (1): Auth Me API

### Community 58 - "Community 58"
Cohesion: 1.0
Nodes (1): RIA Assistant Route

### Community 59 - "Community 59"
Cohesion: 1.0
Nodes (0): 

### Community 60 - "Community 60"
Cohesion: 1.0
Nodes (1): Legacy Coupons Redirect

### Community 61 - "Community 61"
Cohesion: 1.0
Nodes (0): 

### Community 62 - "Community 62"
Cohesion: 1.0
Nodes (1): Explore Projects API

### Community 63 - "Community 63"
Cohesion: 1.0
Nodes (1): Fallback to in-code default curated projects

### Community 64 - "Community 64"
Cohesion: 1.0
Nodes (1): Dashboard Stats API

### Community 65 - "Community 65"
Cohesion: 1.0
Nodes (1): Runtime coupon expiry reconciliation

### Community 66 - "Community 66"
Cohesion: 1.0
Nodes (1): Students Listing API

### Community 67 - "Community 67"
Cohesion: 1.0
Nodes (1): Student Detail API

### Community 68 - "Community 68"
Cohesion: 1.0
Nodes (1): Coupons Listing API

### Community 69 - "Community 69"
Cohesion: 1.0
Nodes (1): Coupon Bulk Action API

### Community 70 - "Community 70"
Cohesion: 1.0
Nodes (1): Coupon lifecycle state machine

### Community 71 - "Community 71"
Cohesion: 1.0
Nodes (1): Coupon Action API

### Community 72 - "Community 72"
Cohesion: 1.0
Nodes (1): Coupon Email API

### Community 73 - "Community 73"
Cohesion: 1.0
Nodes (1): Coupon SMTP delivery workflow

### Community 74 - "Community 74"
Cohesion: 1.0
Nodes (1): User deletion guardrails

### Community 75 - "Community 75"
Cohesion: 1.0
Nodes (1): Coupon CSV Export API

### Community 76 - "Community 76"
Cohesion: 1.0
Nodes (1): CSV Import API

### Community 77 - "Community 77"
Cohesion: 1.0
Nodes (1): CSV import creates students or updates fee balances

### Community 78 - "Community 78"
Cohesion: 1.0
Nodes (1): Coupon code encryption at persistence boundary

### Community 79 - "Community 79"
Cohesion: 1.0
Nodes (1): Login Endpoint

### Community 80 - "Community 80"
Cohesion: 1.0
Nodes (1): Logout Endpoint

### Community 81 - "Community 81"
Cohesion: 1.0
Nodes (1): Badge Component

### Community 82 - "Community 82"
Cohesion: 1.0
Nodes (1): StatusBadge Component

### Community 83 - "Community 83"
Cohesion: 1.0
Nodes (0): 

### Community 84 - "Community 84"
Cohesion: 1.0
Nodes (0): 

### Community 85 - "Community 85"
Cohesion: 1.0
Nodes (1): /api/capstone1/submission

### Community 86 - "Community 86"
Cohesion: 1.0
Nodes (1): /api/admin/capstone1/submissions

### Community 87 - "Community 87"
Cohesion: 1.0
Nodes (1): /api/explore/projects

## Ambiguous Edges - Review These
- `test.py` → `README.md`  [AMBIGUOUS]
  README.md · relation: appears_unreferenced_by_documented_project_workflow
- `Tabs Component` → `DataTable Component`  [AMBIGUOUS]
  src/components/ui/Tabs.tsx · relation: conceptually_related_to
- `Top Star Outline (Orange)` → `Racing Brand Identity`  [AMBIGUOUS]
  public/logo-icon.png · relation: conceptually_related_to
- `README.md` → `PROJECT_STRUCTURE.md`  [AMBIGUOUS]
  PROJECT_STRUCTURE.md · relation: contains_legacy_coupon_domain_descriptions_not_fully_aligned_with_current_capstone_focus

## Knowledge Gaps
- **78 isolated node(s):** `CORS headers for /api/*`, `External streaming LLM endpoint`, `Hardcoded credentials/secrets`, `Primary orange design tokens`, `Coupon Status FSM` (+73 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 25`** (2 nodes): `CORS headers for /api/*`, `next.config.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (2 nodes): `seed.ts`, `main()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (2 nodes): `middleware()`, `middleware.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (2 nodes): `Session token auth check`, `src/app/page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (2 nodes): `DashboardLayout()`, `layout.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (2 nodes): `load()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (2 nodes): `FaqPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (2 nodes): `StatusCell()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (2 nodes): `StudentsPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 34`** (2 nodes): `NewBatchPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (2 nodes): `EditBatchPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 36`** (2 nodes): `PATCH()`, `route.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 37`** (2 nodes): `User Delete API`, `User Admin API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (2 nodes): `LoginPage`, `ALREADY_AUTHENTICATED requires logout before re-login`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (2 nodes): `Card Component`, `StatsCard Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 40`** (2 nodes): `Input Component`, `SearchInput Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (2 nodes): `load()`, `AdminDashboardPage.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (2 nodes): `fetchData()`, `StudentPublicationManager.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 43`** (2 nodes): `StatsCard()`, `StatsCard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 44`** (2 nodes): `ProgressCard()`, `ProgressCard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 45`** (2 nodes): `Document()`, `_document.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 46`** (2 nodes): `App()`, `_app.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 47`** (1 nodes): `Coupon Status FSM`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 48`** (1 nodes): `RiaRedirectPage`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (1 nodes): `Dashboard RIA Route`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 50`** (1 nodes): `Password Change`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (1 nodes): `User Deletion`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 52`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 53`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 54`** (1 nodes): `Legacy Activity Redirect`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 55`** (1 nodes): `Explore Dashboard Page`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 56`** (1 nodes): `Admin Explore Projects API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 57`** (1 nodes): `Auth Me API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 58`** (1 nodes): `RIA Assistant Route`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 59`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 60`** (1 nodes): `Legacy Coupons Redirect`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 61`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 62`** (1 nodes): `Explore Projects API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 63`** (1 nodes): `Fallback to in-code default curated projects`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 64`** (1 nodes): `Dashboard Stats API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 65`** (1 nodes): `Runtime coupon expiry reconciliation`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 66`** (1 nodes): `Students Listing API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 67`** (1 nodes): `Student Detail API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 68`** (1 nodes): `Coupons Listing API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 69`** (1 nodes): `Coupon Bulk Action API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 70`** (1 nodes): `Coupon lifecycle state machine`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 71`** (1 nodes): `Coupon Action API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 72`** (1 nodes): `Coupon Email API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 73`** (1 nodes): `Coupon SMTP delivery workflow`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 74`** (1 nodes): `User deletion guardrails`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 75`** (1 nodes): `Coupon CSV Export API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 76`** (1 nodes): `CSV Import API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 77`** (1 nodes): `CSV import creates students or updates fee balances`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 78`** (1 nodes): `Coupon code encryption at persistence boundary`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 79`** (1 nodes): `Login Endpoint`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 80`** (1 nodes): `Logout Endpoint`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 81`** (1 nodes): `Badge Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 82`** (1 nodes): `StatusBadge Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 83`** (1 nodes): `CalendarWidget.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 84`** (1 nodes): `TaskList.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 85`** (1 nodes): `/api/capstone1/submission`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 86`** (1 nodes): `/api/admin/capstone1/submissions`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 87`** (1 nodes): `/api/explore/projects`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `test.py` and `README.md`?**
  _Edge tagged AMBIGUOUS (relation: appears_unreferenced_by_documented_project_workflow) - confidence is low._
- **What is the exact relationship between `Tabs Component` and `DataTable Component`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Top Star Outline (Orange)` and `Racing Brand Identity`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `README.md` and `PROJECT_STRUCTURE.md`?**
  _Edge tagged AMBIGUOUS (relation: contains_legacy_coupon_domain_descriptions_not_fully_aligned_with_current_capstone_focus) - confidence is low._
- **What connects `CORS headers for /api/*`, `External streaming LLM endpoint`, `Hardcoded credentials/secrets` to the rest of the system?**
  _78 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._