# Graph Report - .  (2026-04-25)

## Corpus Check
- Corpus is ~45,484 words - fits in a single context window. You may not need a graph.

## Summary
- 446 nodes · 549 edges · 66 communities detected
- Extraction: 83% EXTRACTED · 15% INFERRED · 2% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.81)
- Token cost: 72,820 input · 14,310 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Rate Limit|Rate Limit]]
- [[_COMMUNITY_Capstone1 Fetchraceprojects|Capstone1 Fetchraceprojects]]
- [[_COMMUNITY_Explore Caps|Explore Caps]]
- [[_COMMUNITY_Fetchbatch Fetchcoupons|Fetchbatch Fetchcoupons]]
- [[_COMMUNITY_Statscard Browser|Statscard Browser]]
- [[_COMMUNITY_Coupon Csv|Coupon Csv]]
- [[_COMMUNITY_Explore Unlock|Explore Unlock]]
- [[_COMMUNITY_Proposal Capstone2|Proposal Capstone2]]
- [[_COMMUNITY_Button Couponcode|Button Couponcode]]
- [[_COMMUNITY_Buildlevelitems Decide|Buildlevelitems Decide]]
- [[_COMMUNITY_Getauditlogs Getentityauditlogs|Getauditlogs Getentityauditlogs]]
- [[_COMMUNITY_Star Outline|Star Outline]]
- [[_COMMUNITY_Handlecomposerkeydown Handlefileselect|Handlecomposerkeydown Handlefileselect]]
- [[_COMMUNITY_Decryptcoupon Encryptcoupon|Decryptcoupon Encryptcoupon]]
- [[_COMMUNITY_Cardcontent Cardfooter|Cardcontent Cardfooter]]
- [[_COMMUNITY_Formatimportresult Parsecsvcontent|Formatimportresult Parsecsvcontent]]
- [[_COMMUNITY_Createsessiontoken Getsession|Createsessiontoken Getsession]]
- [[_COMMUNITY_Formatimportresult Parsecsvcontent|Formatimportresult Parsecsvcontent]]
- [[_COMMUNITY_Changepassword Createuser|Changepassword Createuser]]
- [[_COMMUNITY_Management Password|Management Password]]
- [[_COMMUNITY_Coupon Actions|Coupon Actions]]
- [[_COMMUNITY_Rootlayout Next|Rootlayout Next]]
- [[_COMMUNITY_Generatecsrftoken Getcsrftoken|Generatecsrftoken Getcsrftoken]]
- [[_COMMUNITY_Detectassetkind Rules|Detectassetkind Rules]]
- [[_COMMUNITY_Login Endpoint|Login Endpoint]]
- [[_COMMUNITY_Legacypageredirect|Legacypageredirect]]
- [[_COMMUNITY_Assignbatch Fetchdata|Assignbatch Fetchdata]]
- [[_COMMUNITY_Fetchbatches Handlecreate|Fetchbatches Handlecreate]]
- [[_COMMUNITY_Handlelogoutcurrentsession Handlesubmit|Handlelogoutcurrentsession Handlesubmit]]
- [[_COMMUNITY_Toast Listener|Toast Listener]]
- [[_COMMUNITY_Datatable Pagination|Datatable Pagination]]
- [[_COMMUNITY_Default Milestones|Default Milestones]]
- [[_COMMUNITY_Race Curated|Race Curated]]
- [[_COMMUNITY_Delete Deletion|Delete Deletion]]
- [[_COMMUNITY_Query Assignment|Query Assignment]]
- [[_COMMUNITY_Seed Main|Seed Main]]
- [[_COMMUNITY_Riaredirectpage|Riaredirectpage]]
- [[_COMMUNITY_Load|Load]]
- [[_COMMUNITY_Capstone1Page|Capstone1Page]]
- [[_COMMUNITY_Publicationpage|Publicationpage]]
- [[_COMMUNITY_Capstone2Page|Capstone2Page]]
- [[_COMMUNITY_Newbatchpage|Newbatchpage]]
- [[_COMMUNITY_Editbatchpage|Editbatchpage]]
- [[_COMMUNITY_Getpagenumbers Pagination|Getpagenumbers Pagination]]
- [[_COMMUNITY_Tabs Handletabchange|Tabs Handletabchange]]
- [[_COMMUNITY_Distributecouponmodal|Distributecouponmodal]]
- [[_COMMUNITY_Couponcode|Couponcode]]
- [[_COMMUNITY_Handleescape Modal|Handleescape Modal]]
- [[_COMMUNITY_Document|Document]]
- [[_COMMUNITY_App|App]]
- [[_COMMUNITY_Statscard|Statscard]]
- [[_COMMUNITY_Input Searchinput|Input Searchinput]]
- [[_COMMUNITY_Cors Headers|Cors Headers]]
- [[_COMMUNITY_Studentcapstonemanager Publicationpage|Studentcapstonemanager Publicationpage]]
- [[_COMMUNITY_Riaredirectpage Ria|Riaredirectpage Ria]]
- [[_COMMUNITY_Index|Index]]
- [[_COMMUNITY_Statscard|Statscard]]
- [[_COMMUNITY_Datatable|Datatable]]
- [[_COMMUNITY_Badge|Badge]]
- [[_COMMUNITY_Button|Button]]
- [[_COMMUNITY_Input|Input]]
- [[_COMMUNITY_Searchinput|Searchinput]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Badge|Badge]]
- [[_COMMUNITY_Statusbadge|Statusbadge]]
- [[_COMMUNITY_Community 65|Community 65]]

## God Nodes (most connected - your core abstractions)
1. `POST()` - 40 edges
2. `GET()` - 33 edges
3. `Batch Detail Dashboard Page` - 10 edges
4. `DELETE()` - 9 edges
5. `handleCapstone2Submission()` - 7 edges
6. `logAction()` - 7 edges
7. `requireAdmin()` - 7 edges
8. `Capstone Submission API` - 7 edges
9. `PUT()` - 6 edges
10. `getSession()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `parseDate()`  [INFERRED]
  src/app/api/import/csv/route.ts → src/lib/csv-parser.ts
- `Legacy Activity Redirect` --legacy_nav_consolidation--> `Batch Detail Dashboard Page`  [AMBIGUOUS]
  src/app/dashboard/activity/page.tsx → src/app/dashboard/batches/[id]/page.tsx
- `middleware()` --calls--> `getSession()`  [INFERRED]
  src/middleware.ts → src/lib/auth.ts
- `GET()` --calls--> `isExpired()`  [INFERRED]
  src/app/api/batches/[id]/route.ts → src/lib/utils.ts
- `getRateLimitInfo()` --calls--> `GET()`  [INFERRED]
  src/lib/rate-limit.ts → src/app/api/batches/[id]/route.ts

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

### Community 0 - "Rate Limit"
Cohesion: 0.04
Nodes (46): logAction(), sanitizeMetadata(), clearSessionCookie(), createSessionToken(), generateCsrfToken(), getCsrfToken(), getSession(), requireAdmin() (+38 more)

### Community 1 - "Capstone1 Fetchraceprojects"
Cohesion: 0.07
Nodes (14): /api/admin/capstone1/submissions, Capstone stage gatekeeping, fetchSubmission(), submitCap1(), submitCap2(), /api/explore/projects, External streaming LLM endpoint, Hardcoded credentials/secrets (+6 more)

### Community 2 - "Explore Caps"
Cohesion: 0.1
Nodes (39): Audit Logging, Session/Auth Guard, Student-to-Batch Assignment, Capstone Phase State Machine, CSRF Token, Role-based Dashboard Routing, Explore Domain Validation, Legacy STAFF->STUDENT Role Mapping (+31 more)

### Community 3 - "Fetchbatch Fetchcoupons"
Cohesion: 0.14
Nodes (8): fetchBatch(), fetchCoupons(), fetchStudent(), handleBulkAction(), handleCouponAction(), handleDelete(), handleDistribute(), handleSendCouponEmail()

### Community 4 - "Statscard Browser"
Cohesion: 0.1
Nodes (4): Browser runtime APIs, CSV export pipeline, Primary orange design tokens, isExpired()

### Community 5 - "Coupon Csv"
Cohesion: 0.11
Nodes (21): Batches API namespace, CAPS Batches API namespace, Coupon Action API, Coupon Bulk Action API, Coupon Email API, Coupons Listing API, Dashboard Stats API, Coupon CSV Export API (+13 more)

### Community 6 - "Explore Unlock"
Cohesion: 0.15
Nodes (14): Admin Explore Projects API, Auth Me API, Capstone Submission API, Explore Projects API, CAPSTONE 2 unlock requires CAPSTONE 1 approval, Capstone Progression Pipeline, Fallback to in-code default curated projects, Publication unlock requires CAPSTONE 2 approval (+6 more)

### Community 7 - "Proposal Capstone2"
Cohesion: 0.18
Nodes (14): Whether proposal approval alone unlocks capstone2 or requires extra admin action, Exact server trigger for publication unlock, Admin Capstone1 Submissions, Admin Submission Detail, Admin Proposal Decision, Admin Milestone Toggle, Admin Workflow Update, ReviewsPage (+6 more)

### Community 8 - "Button Couponcode"
Cohesion: 0.22
Nodes (10): Button Component, CouponCode Component, DistributeCouponModal Component, getSmtpConfig Function, sendCouponEmail Function, ConfirmModal Component, Modal Component, ToastContainer Component (+2 more)

### Community 9 - "Buildlevelitems Decide"
Cohesion: 0.53
Nodes (6): decide(), decideCapstone2(), fetchDetail(), fetchRows(), saveWorkflow(), toggleAdminMilestone()

### Community 10 - "Getauditlogs Getentityauditlogs"
Cohesion: 0.25
Nodes (9): getAuditLogs Function, getEntityAuditLogs Function, logAction Function, sanitizeMetadata Function, Prisma Singleton Client, Coupon Encryption Tradeoffs Rationale, decryptCoupon Function, encryptCoupon Function (+1 more)

### Community 11 - "Star Outline"
Cohesion: 0.46
Nodes (8): Bottom Star Outline (Gray), Duotone Orange-Gray Palette, High-Contrast Readability Intent, REVA RACE Logo Mark, Racing Brand Identity, Top Star Outline (Orange), Wordmark 'RACE', Wordmark 'REVA'

### Community 12 - "Handlecomposerkeydown Handlefileselect"
Cohesion: 0.43
Nodes (4): handleComposerKeyDown(), handleSend(), resizeComposer(), sendMessage()

### Community 13 - "Decryptcoupon Encryptcoupon"
Cohesion: 0.38
Nodes (3): decryptCoupon(), encryptCoupon(), getKey()

### Community 14 - "Cardcontent Cardfooter"
Cohesion: 0.33
Nodes (0): 

### Community 15 - "Formatimportresult Parsecsvcontent"
Cohesion: 0.4
Nodes (3): parseCsvContent(), parseDate(), validateHeaders()

### Community 16 - "Createsessiontoken Getsession"
Cohesion: 0.33
Nodes (6): createSessionToken Function, getSession Function, requireAdmin Function, requireAuth Function, setSessionCookie Function, verifySessionToken Function

### Community 17 - "Formatimportresult Parsecsvcontent"
Cohesion: 0.4
Nodes (6): formatImportResult Function, parseCsvContent Function, parseDate Function, parseFeeValue Function, CSV Required Columns Schema, validateHeaders Function

### Community 18 - "Changepassword Createuser"
Cohesion: 0.6
Nodes (3): createUser(), deleteUser(), loadUsers()

### Community 19 - "Management Password"
Cohesion: 0.4
Nodes (5): User Management, Password Change, User Deletion, SettingsPage, Only admins can manage users

### Community 20 - "Coupon Actions"
Cohesion: 0.4
Nodes (5): Coupon Actions, Coupon Email, Student Detail, StudentDetailPage, Coupon Status FSM

### Community 21 - "Rootlayout Next"
Cohesion: 0.5
Nodes (1): Toast notification system

### Community 22 - "Generatecsrftoken Getcsrftoken"
Cohesion: 0.5
Nodes (4): generateCsrfToken Function, getCsrfToken Function, setCsrfCookie Function, verifyCsrfToken Function

### Community 23 - "Detectassetkind Rules"
Cohesion: 0.5
Nodes (4): detectAssetKind Function, Capstone File Rules, parseCapstoneAssets Function, validateAssetFile Function

### Community 24 - "Login Endpoint"
Cohesion: 0.5
Nodes (4): Login Endpoint, Logout Endpoint, LoginPage, ALREADY_AUTHENTICATED requires logout before re-login

### Community 25 - "Legacypageredirect"
Cohesion: 0.67
Nodes (1): LegacyPageRedirect()

### Community 26 - "Assignbatch Fetchdata"
Cohesion: 0.67
Nodes (0): 

### Community 27 - "Fetchbatches Handlecreate"
Cohesion: 1.0
Nodes (2): fetchBatches(), handleCreate()

### Community 28 - "Handlelogoutcurrentsession Handlesubmit"
Cohesion: 0.67
Nodes (0): 

### Community 29 - "Toast Listener"
Cohesion: 0.67
Nodes (0): 

### Community 30 - "Datatable Pagination"
Cohesion: 0.67
Nodes (3): DataTable Component, Pagination Component, Tabs Component

### Community 31 - "Default Milestones"
Cohesion: 0.67
Nodes (3): Default Capstone 1 Milestones, parseMilestones Function, areMilestonesComplete Function

### Community 32 - "Race Curated"
Cohesion: 1.0
Nodes (3): Curated RACE Projects Catalog, RACE Domains List, getCuratedProjectByTitle Function

### Community 33 - "Delete Deletion"
Cohesion: 0.67
Nodes (3): User Delete API, User Admin API, User deletion guardrails

### Community 34 - "Query Assignment"
Cohesion: 0.67
Nodes (3): Capstone Students Query, Student Batch Assignment, StudentsPage

### Community 35 - "Seed Main"
Cohesion: 1.0
Nodes (0): 

### Community 36 - "Riaredirectpage"
Cohesion: 1.0
Nodes (0): 

### Community 37 - "Load"
Cohesion: 1.0
Nodes (0): 

### Community 38 - "Capstone1Page"
Cohesion: 1.0
Nodes (0): 

### Community 39 - "Publicationpage"
Cohesion: 1.0
Nodes (0): 

### Community 40 - "Capstone2Page"
Cohesion: 1.0
Nodes (0): 

### Community 41 - "Newbatchpage"
Cohesion: 1.0
Nodes (0): 

### Community 42 - "Editbatchpage"
Cohesion: 1.0
Nodes (0): 

### Community 43 - "Getpagenumbers Pagination"
Cohesion: 1.0
Nodes (0): 

### Community 44 - "Tabs Handletabchange"
Cohesion: 1.0
Nodes (0): 

### Community 45 - "Distributecouponmodal"
Cohesion: 1.0
Nodes (0): 

### Community 46 - "Couponcode"
Cohesion: 1.0
Nodes (0): 

### Community 47 - "Handleescape Modal"
Cohesion: 1.0
Nodes (0): 

### Community 48 - "Document"
Cohesion: 1.0
Nodes (0): 

### Community 49 - "App"
Cohesion: 1.0
Nodes (0): 

### Community 50 - "Statscard"
Cohesion: 1.0
Nodes (2): Card Component, StatsCard Component

### Community 51 - "Input Searchinput"
Cohesion: 1.0
Nodes (2): Input Component, SearchInput Component

### Community 52 - "Cors Headers"
Cohesion: 1.0
Nodes (1): CORS headers for /api/*

### Community 53 - "Studentcapstonemanager Publicationpage"
Cohesion: 1.0
Nodes (2): StudentCapstoneManager, PublicationPage

### Community 54 - "Riaredirectpage Ria"
Cohesion: 1.0
Nodes (2): RiaRedirectPage, Dashboard RIA Route

### Community 55 - "Index"
Cohesion: 1.0
Nodes (0): 

### Community 56 - "Statscard"
Cohesion: 1.0
Nodes (0): 

### Community 57 - "Datatable"
Cohesion: 1.0
Nodes (0): 

### Community 58 - "Badge"
Cohesion: 1.0
Nodes (0): 

### Community 59 - "Button"
Cohesion: 1.0
Nodes (0): 

### Community 60 - "Input"
Cohesion: 1.0
Nodes (0): 

### Community 61 - "Searchinput"
Cohesion: 1.0
Nodes (0): 

### Community 62 - "Community 62"
Cohesion: 1.0
Nodes (0): 

### Community 63 - "Badge"
Cohesion: 1.0
Nodes (1): Badge Component

### Community 64 - "Statusbadge"
Cohesion: 1.0
Nodes (1): StatusBadge Component

### Community 65 - "Community 65"
Cohesion: 1.0
Nodes (1): Student Detail API

## Ambiguous Edges - Review These
- `test.py` → `README.md`  [AMBIGUOUS]
  README.md · relation: appears_unreferenced_by_documented_project_workflow
- `Top Star Outline (Orange)` → `Racing Brand Identity`  [AMBIGUOUS]
  public/logo-icon.png · relation: conceptually_related_to
- `DataTable Component` → `Tabs Component`  [AMBIGUOUS]
  src/components/ui/Tabs.tsx · relation: conceptually_related_to
- `README.md` → `PROJECT_STRUCTURE.md`  [AMBIGUOUS]
  PROJECT_STRUCTURE.md · relation: contains_legacy_coupon_domain_descriptions_not_fully_aligned_with_current_capstone_focus
- `Request Middleware` → `Audit Logs API`  [AMBIGUOUS]
   · relation: likely_supplies_x_user_headers_not_consumed_in_handler
- `Admin Capstone Milestone Verification API` → `Student Capstone Milestones API`  [AMBIGUOUS]
   · relation: may_cause_last_write_wins_conflict_on_concurrent_updates
- `Batches Dashboard Page` → `Batches API namespace`  [AMBIGUOUS]
  src/app/api/capstone1/submission/route.ts · relation: route_namespace_mismatch_possible
- `Batch Detail Dashboard Page` → `Legacy Activity Redirect`  [AMBIGUOUS]
  src/app/api/capstone1/submission/route.ts · relation: legacy_nav_consolidation
- `Capstone Lifecycle` → `Exact server trigger for publication unlock`  [AMBIGUOUS]
  src/app/dashboard/publication/page.tsx · relation: unknown_guard_in
- `Capstone Lifecycle` → `Whether proposal approval alone unlocks capstone2 or requires extra admin action`  [AMBIGUOUS]
  src/app/dashboard/publication/page.tsx · relation: unknown_transition_in

## Knowledge Gaps
- **82 isolated node(s):** `Badge Component`, `StatusBadge Component`, `Card Component`, `Input Component`, `Pagination Component` (+77 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Seed Main`** (2 nodes): `seed.ts`, `main()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Riaredirectpage`** (2 nodes): `RiaRedirectPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Load`** (2 nodes): `load()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Capstone1Page`** (2 nodes): `Capstone1Page()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Publicationpage`** (2 nodes): `PublicationPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Capstone2Page`** (2 nodes): `Capstone2Page()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Newbatchpage`** (2 nodes): `NewBatchPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Editbatchpage`** (2 nodes): `EditBatchPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Getpagenumbers Pagination`** (2 nodes): `getPageNumbers()`, `Pagination.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Tabs Handletabchange`** (2 nodes): `Tabs.tsx`, `handleTabChange()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Distributecouponmodal`** (2 nodes): `DistributeCouponModal()`, `DistributeCouponModal.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Couponcode`** (2 nodes): `CouponCode()`, `CouponCode.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Handleescape Modal`** (2 nodes): `handleEscape()`, `Modal.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Document`** (2 nodes): `Document()`, `_document.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `App`** (2 nodes): `App()`, `_app.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Statscard`** (2 nodes): `Card Component`, `StatsCard Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Input Searchinput`** (2 nodes): `Input Component`, `SearchInput Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Cors Headers`** (2 nodes): `CORS headers for /api/*`, `next.config.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Studentcapstonemanager Publicationpage`** (2 nodes): `StudentCapstoneManager`, `PublicationPage`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Riaredirectpage Ria`** (2 nodes): `RiaRedirectPage`, `Dashboard RIA Route`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Index`** (1 nodes): `index.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Statscard`** (1 nodes): `StatsCard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Datatable`** (1 nodes): `DataTable.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Badge`** (1 nodes): `Badge.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Button`** (1 nodes): `Button.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Input`** (1 nodes): `Input.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Searchinput`** (1 nodes): `SearchInput.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 62`** (1 nodes): `db.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Badge`** (1 nodes): `Badge Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Statusbadge`** (1 nodes): `StatusBadge Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 65`** (1 nodes): `Student Detail API`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `test.py` and `README.md`?**
  _Edge tagged AMBIGUOUS (relation: appears_unreferenced_by_documented_project_workflow) - confidence is low._
- **What is the exact relationship between `Top Star Outline (Orange)` and `Racing Brand Identity`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `DataTable Component` and `Tabs Component`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `README.md` and `PROJECT_STRUCTURE.md`?**
  _Edge tagged AMBIGUOUS (relation: contains_legacy_coupon_domain_descriptions_not_fully_aligned_with_current_capstone_focus) - confidence is low._
- **What is the exact relationship between `Request Middleware` and `Audit Logs API`?**
  _Edge tagged AMBIGUOUS (relation: likely_supplies_x_user_headers_not_consumed_in_handler) - confidence is low._
- **What is the exact relationship between `Admin Capstone Milestone Verification API` and `Student Capstone Milestones API`?**
  _Edge tagged AMBIGUOUS (relation: may_cause_last_write_wins_conflict_on_concurrent_updates) - confidence is low._
- **What is the exact relationship between `Batches Dashboard Page` and `Batches API namespace`?**
  _Edge tagged AMBIGUOUS (relation: route_namespace_mismatch_possible) - confidence is low._