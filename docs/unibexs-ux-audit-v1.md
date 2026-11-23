# Unibexs UX Audit

Updated review edition • 23 November 2026

**Deliverable:** updated `unibexs-ux-audit-v1.pdf`. This edition supersedes the old PDF for current review while retaining the original Markdown snapshot in docs/archive.

**Source state:** frontend `3b95211d`. Backend behavior and production permissions are not certified by this UI review.

## 1. Executive summary

The interface has a coherent brand system and useful role-specific entry points. Recent work improves application queue accuracy, navigation, upload recovery, mobile focus handling and role clarity. Finance Home and Commission queue now serve different purposes.

The current evidence register contains **23 findings: 22 implemented in the workspace and one shared-component migration still ongoing**. “Implemented” means code changes and recorded checks exist; it does not mean verified in production or that every original v1 issue is closed.

The original 10 November audit also contained 23 findings, with different IDs and categories. This edition keeps that baseline visible in a separate crosswalk. It does not merge the two sets or repeat old whole-portal pass claims as current measurements.

### Review decision

Proceed with a controlled staging verification pass. Do not use this PDF as release certification. The highest remaining work is real-role/financial verification, queue scaling, assistive-technology checks and inspection of previously unvisited routes.

### What should be preserved

- The Unibexs brand tokens, clear card hierarchy and consistent shared controls.
- Role-specific entry points and operational work before analytics where people have daily tasks.
- Accurate filtered totals, restorable list URLs and same-tab return navigation.
- Inline upload failures with retained files, Retry and real cancellation where wired.
- Visible keyboard focus, mobile drawer containment and reduced-motion support.
- The separate Finance overview and operational queue; one page should not duplicate the other.

## 2. Evidence and limits


Evidence source | What it supports | What it does not prove
--- | --- | ---
Original v1 and v3 Markdown | Historical findings and reported changes on 10 November. | Fresh checks of 123 pages, WCAG compliance or current route coverage.
audit-evidence/findings.json | 23 follow-up findings with changes, priority, effort and verification notes. | That all original v1 findings are resolved.
Recorded browser checks | Inspected role queues, filter restoration, mobile drawer, uploads, chart tabs and Finance navigation. | Real authentication, delivery, storage-provider behavior or live financial mutations.
Recorded automated checks | Full suite of 781 tests passed before the final navigation guard test; later focused chart and Finance suites passed. | A full release regression rerun for this PDF or proof of production correctness.
23 November Finance capture | Home has overview content; Commission queue has table/actions; no duplicate insights. | Financial accuracy or permissions against real data.

### Scope not re-inspected

University/language-center management and edit flows; logistics management; bank/settings editors; notification detail flows; staff detail/edit; full registration and verification completion; Reviewer verification detail; feature-gated public profiles; every Account manager application detail state; onboarding; and backend denial/expiry paths still need a targeted pass.

The PDF includes recorded fixture screenshots. They show interface behavior, not real people or financial outcomes. No real invitation, application, payment or dispute update was submitted for this document.

## 3. Current product decisions

- **No drafts:** remove the old Save draft recommendation. The application form has no autosave, saved draft or resume action. Leaving warns that entered information will be lost; submission sends is_draft=false.
- **Admin applications:** Admin Home has no Applications requiring action queue or KPI. Account managers retain that operational queue.
- **Finance separation:** Home contains summaries, charts and recent activity. Commission queue contains search, filters, table and payment actions.
- **Pending review:** the Advisor distribution tab is a chart comparing pending and verified profiles, not a person list.
- **Brand voice:** human wording may change; role codes, status codes, identity and permissions must not change just to make copy consistent.

## 4. Current finding register

UI-01–UI-23 are the current follow-up evidence IDs. The original v1 IDs appear in Appendix A.


ID | Finding | Priority | Effort | Current state
--- | --- | --- | --- | ---
UI-01 | Mobile navigation does not manage focus | High | Medium | Implemented in workspace
UI-02 | Advisor pagination uses the wrong filtered total | High | Small | Implemented in workspace
UI-03 | Application sorting only sorts the fetched page | High | Medium | Implemented in workspace
UI-04 | Staff ownership disappears on mobile cards | High | Small | Implemented in workspace
UI-05 | Mobile form actions occupy excessive working space | High | Medium | Implemented in workspace
UI-06 | Search and filter state cannot be restored reliably | Medium | Medium | Implemented in workspace
UI-07 | Opening every application forces a new tab | Medium | Small | Implemented in workspace
UI-08 | Active-only application scope is not obvious | Medium | Small | Implemented in workspace
UI-09 | Action needed cannot be selected as a list filter | Medium | Medium | Implemented in workspace
UI-10 | Document correction action is distant from the error | Medium | Small | Implemented in workspace
UI-11 | Document submission button is vague | Medium | Small | Implemented in workspace
UI-12 | Failed uploads remove the selected file | Medium | Medium | Implemented in workspace
UI-13 | Upload cancellation is advertised but disabled | Medium | Medium | Implemented in workspace
UI-14 | Staff role selection lacks permission guidance | Medium | Small | Implemented in workspace
UI-15 | Role names and staff scope do not match across screens | Medium | Small | Implemented in workspace
UI-16 | Finance currency selector has ambiguous scope | Medium | Small | Implemented in workspace
UI-17 | Catalogue completeness overstates readiness | Medium | Small | Implemented in workspace
UI-18 | Completed registration appears in a pending queue | Medium | Medium | Implemented in workspace
UI-19 | Analytics precede urgent daily tasks | Medium | Medium | Implemented in workspace
UI-20 | Important statuses truncate near the table breakpoint | Medium | Medium | Implemented in workspace
UI-21 | Advisor catalogue exposes internal management language | Low | Small | Implemented in workspace
UI-22 | Minor copy and count inconsistencies weaken polish | Low | Small | Implemented in workspace
UI-23 | Parallel field and table APIs create maintenance overhead | Low | Medium | Migration ongoing

## 5. Role-specific behavior to preserve and verify


Role | Current intended flow | Required release check
--- | --- | ---
Advisor | Find the next permitted task, restore the queue view, upload documents and submit without drafts. | Agency subtype restrictions, retained upload/retry behavior, accurate action ownership and real storage failure handling.
Account manager | Work assigned/shared applications and follow up with Advisors. | Scope does not expand; queue totals and permitted actions agree with the backend.
Admin | Review Advisors, oversee applications and manage staff/finance access. | No false application-action queue; oversight links do not imply operational ownership.
Reviewer | Review Advisor profiles and registration progress. | Email verification is not profile approval; completed registrations are not presented as pending work.
Finance | Use Home for financial overview, then Commission queue for pay-ins, payouts and disputes. | Finance permissions, money/currency accuracy, duplicate guards, receipts, replacements and disputes on a safe backend.
Data entry | Maintain catalogue and required information. | Incomplete/hidden records are explained accurately; long forms and shared component use are inspected.

## 6. Detailed current findings

The problem and impact describe the original observation in the current register. The resolution and verification describe the recorded workspace change. Remaining limitations are explicit.

### UI-01. Mobile navigation does not manage focus

**Page / component:** Shared Sidebar / every role below desktop width

**Priority:** High • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** Opening Menu leaves focus on the trigger. Tab eventually enters background search and catalogue links while the scrim is visible. When closed, sidebar links remain focusable outside the viewport; the home link was measured at x = −236px. The drawer is translated away, without inert/hidden behavior.

**User impact:** Keyboard and assistive technology users can lose their place, reach invisible controls, or operate the obscured page.

**Improvement:** Mobile sidebar now uses shared overlay focus handling, makes the closed drawer inert, locks background interaction while open, and restores the trigger on Escape.

**Recorded verification:** Browser: focus remained inside the drawer through 35 Tab presses; Escape returned focus to Menu; desktop navigation remained available. Three regression tests.

**Source:** src/components/ub/navigation/layout/Sidebar.tsx; AppShell.tsx; flows.json; verification.json

### UI-02. Advisor pagination uses the wrong filtered total

**Page / component:** Advisor → Applications → filtered results

**Priority:** High • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** displayTotal uses grandTotal whenever a page has 10 rows. grandTotal excludes the search, university, stage and stage-status filters, although the list request returns the correct filtered total. A short page instead derives the total from offset + row count.

**User impact:** A filtered set of 10 matches out of 100 can show 100 results and ten pages, leading users into empty pages and making the count untrustworthy.

**Improvement:** Advisor and Account manager pagination now use the filtered total directly. Read-only backend source inspection confirms that Admin does not support university_id or partner_id on its application list endpoint. Admin university and partner filters therefore operate on the complete authorized collection before visible pagination; university matching uses the returned name because Admin rows do not expose a university ID.

**Recorded verification:** Regression tests cover full pages with filtered totals, a university match beyond the first API page, and no invented backend parameters. Matching by university name is a compatibility limitation if names are duplicated; backend ID filtering remains preferable.

**Source:** src/features/applications/partner/components/table/PartnerApplications.tsx: displayTotal and TablePagination

### UI-03. Application sorting only sorts the fetched page

**Page / component:** Shared ApplicationsTable → Admin, Advisor, Account manager

**Priority:** High • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** Sortable columns use DataTable’s default client sort. ApplicationsTable receives an already paginated result and does not expose server sort controls or manualSort. Admin has 21 results across two desktop pages.

**User impact:** Sorting Student or Updated appears to order the full queue, but only rearranges the current subset. Users can miss a student or incorrectly infer which case is oldest.

**Improvement:** All three application lists now load the full authorized matching set before sorting and pagination. Existing API endpoints and supported parameters are retained; no unsupported sort parameter is sent. Ordinary unsorted/unfiltered requests remain server-paginated. Complete-set operations stop at 200 pages of 100 rows and show an error on incomplete, repeated or changing pages rather than showing misleading partial totals.

**Recorded verification:** Service tests verify the alphabetically first record beyond the first 100-row API batch moves to the first visible page; cancellation, failed later pages, duplicate pages and the 20,000-row boundary are covered.

**Remaining limit:** complete-set sorting/actor filtering loads up to 20,000 matching rows; prefer backend sorting/filtering and stable pagination at scale.

**Source:** src/features/applications/components/ApplicationsTable.tsx; src/components/ub/data/tables/DataTable.tsx: sortRows/manualSort

### UI-04. Staff ownership disappears on mobile cards

**Page / component:** Admin and Account manager → Applications

**Priority:** High • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The owner column is marked mobileSecondary and hidden below 1024px. Admin’s Advisor / manager cells all had display:none at 390px.

**User impact:** Staff cannot identify whom to contact or distinguish assigned cases while triaging on a phone or tablet. Opening each record adds unnecessary work.

**Improvement:** Advisor / manager ownership is retained on mobile application cards with a visible label.

**Recorded verification:** Browser: ownership is visible at 390px and desktop remains unchanged.

**Source:** src/features/applications/components/ApplicationsTable.tsx; src/components/ub/data/tables/TableStyles.css; verification.json

### UI-05. Mobile form actions occupy excessive working space

**Page / component:** Advisor → New application → step 1

**Priority:** High • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** At 390 × 844, the sticky form footer takes roughly 148px above the 64px bottom navigation. Save draft occupies its own row, Continue another, and Step 1 of 3 repeats below. The footer crosses the field area while scrolling.

**User impact:** Around a quarter of the viewport is reserved for actions before accounting for the header or software keyboard. Users see fewer fields and validation messages and must scroll more.

**Improvement:** Mobile application footer now uses one action row; the duplicate mobile step count is removed. Save draft becomes compact on subsequent steps.

**Recorded verification:** Browser: footer reduced from approximately 148px to 69px; no horizontal overflow at 320px. Real software-keyboard behavior remains untested.

**Source:** src/features/applications/form/ApplicationFormView.tsx: sticky footer

### UI-06. Search and filter state cannot be restored reliably

**Page / component:** Applications lists → search, filters and detail return

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** Searching Amina leaves the URL unchanged; reloading resets the query to empty. Stage/lifecycle query parameters are consumed on mount, while subsequent user changes remain local state.

**User impact:** Users lose their working queue after reload, cannot share an exact view, and may return to a stale stage encoded in an old URL.

**Improvement:** Application lists for Advisor, Admin and Account manager now share a URL-backed state hook for search, university, stage, stage status, lifecycle, page and sort direction. Browser history changes restore the view; changing filters resets the page.

**Recorded verification:** Browser: all three roles restore Amina search and Student sort after reload and breadcrumb return; Admin page 2 survives reload. Four hook tests cover aliases, invalid query values, batched filter updates and history restoration.

**Source:** src/features/applications/partner/components/table/PartnerApplications.tsx; src/features/applications/hooks/useStageParam.ts; flows.json

### UI-07. Opening every application forces a new tab

**Page / component:** Shared ApplicationsTable

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** Student links include target=_blank and rows open records in a new tab. Screen-reader text announces this, but there is no visible cue next to the student name.

**User impact:** Routine review creates many tabs, especially awkward on phones. Users lose the familiar back-to-results flow and can overlook which tab contains their queue.

**Improvement:** Application rows open in the same tab by default and carry a validated return URL. The Applications breadcrumb returns to the role’s exact list view; modifier-key browser navigation remains available through native links.

**Recorded verification:** Browser: all three roles open app_001 in the current tab and restore the search/sort view from the breadcrumb.

**Source:** src/features/applications/components/ApplicationsTable.tsx: rowLinkTarget

### UI-08. Active-only application scope is not obvious

**Page / component:** Applications → initial list and pipeline

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The default lifecycle is Active, but its filter chip is intentionally suppressed and the filter badge is zero. The visible pipeline cards say percentages of applications without an explicit active scope heading.

**User impact:** Users can interpret the list as all applications and conclude that held or cancelled records are missing.

**Improvement:** Application lists explicitly show their lifecycle scope below search, including the default active-only view.

**Recorded verification:** Browser: Showing: active applications is visible even with no optional filters.

**Source:** src/components/ub/navigation/controls/ApplicationFilterBar.tsx; PartnerApplications.tsx

### UI-09. Action needed cannot be selected as a list filter

**Page / component:** Applications → Filters

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** The drawer offers lifecycle, stage, university and stage status, but no Waiting on me / Action needed option, despite action badges appearing throughout the list and dashboards.

**User impact:** Advisors and staff must understand many individual statuses or scan the queue to isolate work they can perform now.

**Improvement:** The shared filter drawer now offers Next step belongs to: Any next actor, Advisor or Unibexs. A removable chip and URL parameter preserve the selection. Actor filtering uses the generated workflow actor rules across the complete authorized result set before pagination; dashboard application links carry the matching actor filter. This groups workflow ownership and does not grant permissions.

**Recorded verification:** Tests verify transactional drawer Apply, chip removal, URL restoration/page reset and a matching actor beyond the first API page. Staff badges and dashboard action counts use the same workflow helper.

**Source:** src/components/ub/navigation/controls/ApplicationFilterBar.tsx; src/features/applications/stages.ts

### UI-10. Document correction action is distant from the error

**Page / component:** Advisor → application app_001 → Documents / Summary

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** Academic Transcript shows Needs replacing and a useful rejection reason, but its row offers only download. Replacement requires the generic Upload required documents action in the header and a separate modal.

**User impact:** Users naturally look next to the rejected file for the fix. The detached action adds searching and makes the relationship between rejection and replacement less clear.

**Improvement:** Eligible rejected documents now offer Replace file beside their reason. It opens the existing required-document uploader with the selected required document prioritized. Agency team views, unrequested document types and explicit per-file restrictions do not gain access.

**Recorded verification:** Browser: app_001 transcript row opens the uploader. Four tests cover the permitted action and read-only, unrequested and per-file denied conditions.

**Source:** src/features/applications/components/DocumentRow.tsx; application app_001

### UI-11. Document submission button is vague

**Page / component:** Advisor → Required documents modal

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The correction modal ends with Confirm, while the user is selecting replacement evidence and sending it for review.

**User impact:** Users cannot tell whether Confirm saves a selection, uploads a file, or submits the correction to Unibexs.

**Improvement:** The uploader action now says Send documents for review; success copy states that documents were sent to Unibexs for review.

**Recorded verification:** Browser: explicit submit label in the correction dialog. Actual submission and production success were not exercised.

**Source:** Required documents modal opened from app_001

### UI-12. Failed uploads remove the selected file

**Page / component:** Advisor → application form upload handler

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** useApplicationForm replaces the slot with an uploading item, then removes that item in catch and shows a toast. It retains no failed row or Retry action in that slot.

**User impact:** On an unreliable connection, users must find and select the same file again. A detached error notification is harder to associate with the document.

**Improvement:** The new-application uploader retains the failed File and filename, shows an inline error and Retry upload, and preserves the previous accepted file during replacement. Cancelling or discarding a failed replacement restores the accepted file; failed uploads cannot be submitted.

**Recorded verification:** Browser: an injected HTTP 503 at the local discard-upload endpoint shows a retained file and Retry upload; retry succeeds without another file selection. Hook tests cover retry, accepted-file preservation and late response suppression. No real storage provider failure was exercised.

**Source:** src/features/applications/form/useApplicationForm.ts: upload catch; FileUpload.tsx: FileUploadStatus

### UI-13. Upload cancellation is advertised but disabled

**Page / component:** Application form DocumentSlot and UploadField adapter

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** FileUpload renders a Cancel upload accessible name for uploading rows, but callers disable the whole uploader while uploading. UploadField also sends no distinct cancellation callback.

**User impact:** A stalled or accidentally selected upload cannot be cancelled through the control that describes itself as cancellation.

**Improvement:** The application form now has actual cancellation through AbortSignal and XMLHttpRequest.abort. Cancelling removes a new attempt or restores its previous accepted file. Shared FileUpload and UploadField only advertise cancellation when a real handler exists; unsupported flows omit the false affordance.

**Recorded verification:** Browser: cancelling a delayed replacement restores the original uploaded filename. Transport tests verify xhr.abort and AbortError; hook tests verify restoration and that a late response cannot overwrite the restored file. Cancellation is wired for the new-application form, not newly added to every other upload flow.

**Source:** src/components/ub/forms/uploads/FileUpload.tsx; UploadField.tsx; ApplicationFormView.tsx: DocumentSlot

### UI-14. Staff role selection lacks permission guidance

**Page / component:** Admin → Staff users → Invite staff user

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The form offers a Role selector with no description of what each role can view or change. Its initial placeholder is Select….

**User impact:** An administrator must already know the authorization model, increasing the chance of assigning excessive or insufficient access.

**Improvement:** Staff invitations explain role responsibilities below the selector and use Choose a staff role as the placeholder.

**Recorded verification:** Browser: choosing Reviewer displays its profile and registration responsibility. This is guidance based on the current interface, not a replacement for backend permission enforcement.

**Source:** src/features/staff-users/components/admin/InviteStaffUserModal.tsx

### UI-15. Role names and staff scope do not match across screens

**Page / component:** Admin → Staff users and invitation

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The subtitle says admin, reviewer and data entry accounts, while the table also lists Finance Officer, Marketing Lead and Support Agent. The table uses Application Reviewer, while invitations use Reviewer.

**User impact:** Administrators cannot tell which roles are supported for creation versus display, or whether similar labels refer to the same access.

**Improvement:** One supported-role map now supplies invitation, filter, directory and staff-detail labels. Existing custom roles retain their API names, and the directory explains which roles can be invited. Finance is now a supported invitation role using the existing backend finance code; its labels and staff filters use the same map.

**Recorded verification:** Updated supported-role invitation test passes. Browser verifies the Finance option without sending an invitation; Finance profile and workspace labels are consistent in the fixture preview.

**Latest change:** Finance is now a supported invitation role and has its own workspace. No real staff account was created by adding the preview role.

**Source:** src/features/staff-users/components/admin/InviteStaffUserModal.tsx; /admin/staff-users

### UI-16. Finance currency selector has ambiguous scope

**Page / component:** Admin → Finance Queue

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The page says pick a currency and shows RM selected for summaries, but the commission management table on the same page includes USD 3,750 alongside RM rows.

**User impact:** Users may assume the selector filters the entire page. Currency scope ambiguity is particularly costly when reviewing batches or payouts.

**Improvement:** Finance labels now identify Summary currency and explain that activity and the payment queue include all currencies. The queue header also names its all-currency scope.

**Recorded verification:** Browser: Summary currency is the selector name and the scope explanation is visible. No payout submitted.

**Source:** src/features/applications/payouts/components/admin/FinanceQueuePage.tsx

### UI-17. Catalogue completeness overstates readiness

**Page / component:** Data entry → Home

**Priority:** Medium • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** Catalogue completeness says All 28 programs are complete while Intakes not set reports six programs. Code confirms that completeness checks only name, university, qualification, field of study and delivery mode.

**User impact:** Data entry staff can read complete as ready for Advisors even when intake planning is unavailable.

**Improvement:** Catalogue completeness is renamed Required program fields. It explicitly lists the checks and says intake dates are checked separately.

**Recorded verification:** Browser: the success panel no longer claims programs are operationally complete; updated dashboard tests pass.

**Source:** src/features/overview/components/OverviewVisual.tsx; services/dashboardPlans.ts

### UI-18. Completed registration appears in a pending queue

**Page / component:** Reviewer → Home → Pending registrations

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** Farhan Qureshi appears with Completed under Pending registrations and a waiting duration. The mapper includes all records returned by the pending-registration endpoint without distinguishing completed progress.

**User impact:** Reviewers may spend time following up a registration that has already finished or mistrust the queue definition.

**Improvement:** Read-only backend source inspection confirms that the registration endpoint intentionally returns the latest attempt per email, including completed attempts. The dashboard and directory now say Registration progress; the metric says Registrations / All registration stages. Completed rows say Registered, have no waiting age and cannot be resent. One shared presentation map defines labels and resend eligibility. Totals retain the API definition.

**Recorded verification:** Registration mapper tests verify Registered with no waiting duration, completed and unknown resend restrictions, and totals including both completed and awaiting records.

**Source:** src/features/overview/services/overviewApi.ts: registrations mapper

### UI-19. Analytics precede urgent daily tasks

**Page / component:** Advisor/Admin/Account manager → Home, especially mobile

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** The large Insights chart sits above the actionable queue. On the 390px Advisor home, Your next steps begins well below the first viewport after metrics, chart and legend.

**User impact:** Returning users must scroll past reporting to find work. The dashboard emphasizes distribution over the next decision.

**Improvement:** Role home pages now present work queues before the Insights card. Existing analytics, currency summaries and drill-downs remain available below the operational work.

**Recorded verification:** Browser: at 390px, Your next steps appears before Insights and the first action is visible within the initial working viewport.

**Latest change:** Finance Home and Commission queue were split after duplication was identified; overview charts no longer repeat on the Finance queue route.

**Source:** src/features/overview/components/RoleOverview.tsx

### UI-20. Important statuses truncate near the table breakpoint

**Page / component:** Admin → Applications at 1024px

**Priority:** Medium • **Effort:** Medium • **State:** Implemented in workspace

**Original issue:** At 1024px the UI switches to the desktop table. Advisor names and key statuses such as Corrections requested by Unibexs are ellipsized. Badges rely on title tooltips for full text.

**User impact:** Touch users cannot reliably hover to recover the next-action meaning. Dense columns hide the information needed to choose a case.

**Improvement:** Application status badges and owner names wrap in desktop/tablet tables instead of requiring hover to read truncated values.

**Recorded verification:** Browser: status label computed white-space is normal at 1024px; screenshot confirms wrapping.

**Source:** src/components/ub/data/tables/TableStyles.css; ApplicationsTable.tsx

### UI-21. Advisor catalogue exposes internal management language

**Page / component:** Advisor → Knowledge Hub / Programs

**Priority:** Low • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** The read-only Advisor catalogue says Explore and manage all programs, universities, and learning resources and repeats Visible on each card.

**User impact:** The copy implies editing capabilities and consumes card space with an internal visibility state that is not useful for choosing a program.

**Improvement:** Advisor catalogue copy now says Find a program for your student; internal visibility badges are omitted for Advisor cards. Shared cards retain visibility by default for management screens.

**Recorded verification:** Browser: no Visible label in the Advisor catalogue and task-oriented copy is present.

**Source:** /partner/knowledge-hub

### UI-22. Minor copy and count inconsistencies weaken polish

**Page / component:** Application lists and catalogue forms

**Priority:** Low • **Effort:** Small • **State:** Implemented in workspace

**Original issue:** Search with one match renders 1 results. Program and Programme both appear within the new-application flow. Send Invitation uses title case while surrounding actions use sentence case.

**User impact:** Small inconsistencies make the product feel assembled from different systems and add avoidable translation/copy maintenance.

**Improvement:** The specific audited copy examples are corrected: 1 result, Program in the application step heading, and sentence-case Send invitation.

**Recorded verification:** Browser: the Amina search displays 1 result. Other wording changes were inspected in source; this is not a claim that all product copy has been standardized.

**Source:** TablePagination.tsx; ApplicationFormView.tsx; InviteStaffUserModal.tsx

### UI-23. Parallel field and table APIs create maintenance overhead

**Page / component:** Shared UI library and feature integrations

**Priority:** Low • **Effort:** Medium • **State:** Partially implemented; migration ongoing

**Original issue:** The library contains canonical Input/Combobox/FileUpload plus legacy formData adapters, while table styling still supports ub-legacy-table. Some adapters already correctly delegate to canonical components; others carry different contracts.

**User impact:** Fixes to labeling, sizing, upload states or errors can require multiple integration paths and regress unevenly across features.

**Improvement:** InputField and TextareaField now delegate rendering to canonical Input and Textarea while preserving nested form paths, email normalization, reference casing, numeric zero, date bounds and accessible errors. All three application role hooks share the same cancellable latest-result request lifecycle. Registration labels and collection loading are shared. The existing project structure guide documents canonical components and contracts. Legacy table consumers remain for incremental migration.

**Recorded verification:** Adapter tests cover nested values, zero, email normalization, reference casing, date limits, helper/error behavior and textarea callbacks. Existing role hook race tests and the full regression suite pass. This is incremental consolidation, not removal of all compatibility layers.

**Source:** src/components/ub/forms; src/components/ub/data/tables; docs/project-structure.md

## 7. Selected visual evidence

Fixture data only. The captions state what each screenshot demonstrates. Detailed labels are also described in the text so readers do not have to infer the finding from a scaled image.

### Pending-review chart

The pending-review tab compares the pending and verified Advisor counts. It preserves keyboard focus and uses the same chart language as the other dimensions.

![Pending-review chart: five pending and sixteen verified Advisors in the inspected fixture.](../audit-evidence/updated-pending-review-chart.png)

### Finance Home — overview only

The Home page shows financial summaries, charts and recent activity, plus a direct link to Commission queue. The operational payment table is absent.

![Finance Home after separating the overview from the operational queue.](../audit-evidence/finance-overview-current.png)

### Commission queue — operational work

The queue opens directly to search, filters and the commission table. Summary charts are absent; payment actions remain in the operational flow.

![Commission queue after removing duplicated overview content.](../audit-evidence/finance-queue-current.png)

## 8. Prioritized action plan


Priority | Next work | Acceptance / effort
--- | --- | ---
High | Verify real role and financial workflows on a safe backend. | Advisor/manager scope, Finance mutations, receipt uploads and permission denial agree with backend rules. Large.
High | Exercise application submission and storage failures. | No draft controls; required fields, leave warning, retry, cancellation and uncertain outcomes are clear. Medium.
Medium | Move large queue sort/actor filters to supported backend queries. | Records beyond page one sort correctly without loading the full result set; accurate counts beyond 20,000 rows. Large / backend coordination.
Medium | Complete accessibility and device checks. | Keyboard-only, screen reader, Safari, software keyboard, tablet, dark mode and RTL are checked on current routes. Large across the portal.
Low | Continue incremental component migration. | Touched legacy field/table consumers use canonical APIs; compatibility layers remain until all consumers migrate. Medium.
Low | Inspect remaining screens for terminology and empty/error states. | Each new finding has a reproduction, impact, bounded fix and verification evidence. Small per screen.

### Recommended review session

Use one representative from each operational role and an agency member. Ask them to locate the next task, restore a filtered queue, recover an upload, interpret a notification, and complete a permitted financial or review action with safe synthetic records. Measure task success, time to find work, mistaken clicks and recovery success before and after changes.

## Appendix A. Original v1 findings — current disposition

These are the original 10 November IDs, not the UI-01–UI-23 register. Historical findings are retained for traceability. A v3 source claim is labeled historical rather than presented as a fresh test result.


Original ID / finding | Current disposition | Evidence or next step
--- | --- | ---
U1 — "Needs your action" means something different on every screen | Improved; real-role verification remains | Current actor-based queues and filters are recorded. Notification counts and application counts are different measures; verify permitted actions with a safe backend.
U2 — Account manager Commission page shows placeholder data | Historical fix; verify all remaining routes | The old v3 source records removal of the placeholder commission page. Current Finance has a real overview and a separate operational queue.
U3 — The same state has many names, and system names leak | Improved; backend proposal pending | Current frontend labels and the separate backend naming report reduce drift. Stored backend names and permission decisions are not migrated.
U4 — On phones, tasks sit below a stack of totals | Implemented in inspected homes | Work precedes analytics on operational role homes; Finance Home is an overview with a direct queue link.
U5 — Application tables hide the status and the date | Implemented in inspected application lists | Mobile ownership, status readability and breakpoint behavior were improved. Uninspected table families remain outside that claim.
U6 — Advisors can't see the commission that's coming | Partial / broader validation needed | Commission components and Finance summaries exist. Verify Advisor expectations and live commission calculations before closing the original visibility concern.
U7 — The menu structure doesn't match how people think about the work | Partial / product review remains | Role navigation is clearer and Finance pages have distinct purposes. A full information-architecture task study has not been repeated.
U8 — Role pages don't show what a role can do | Improved; production permissions unverified | Finance is a dedicated role area; invitation guidance explains supported staff roles. Preview sessions are not production authorization.
U9 — Dashboards repeat the same numbers several times | Implemented for the Finance duplication reported | Home now shows summaries/charts/activity; Commission queue shows the searchable table and payment actions.
U10 — New application: required fields and lost work | Policy revised; no drafts by design | Required-field guidance, leave warning and upload recovery are present. Remove the old Save draft recommendation; unfinished applications are not saved.
U11 — Apply as Advisor doesn't explain the offer | Not re-inspected | Public Advisor registration value proposition still needs a targeted content and conversion review.
U12 — Notifications are hard to scan | Partial / backend work pending | Notification copy is mapped in the separate report. Full notification scanning and live channel verification are not certified by that proposal.
U13 — Admin and data-entry forms are long and use developer wording | Partial / migration ongoing | Text and textarea adapters share canonical controls. Remaining long admin/data-entry forms still need targeted inspection.
U14 — Invite and verification links end in a dead end | Historical removal; recheck current invitation journey | The old v3 source marks the unused invite pages removed. Real invitation email/verification completion remains untested in the current pass.
U15 — Long reference pages and a tracker that stops early | Not fully re-inspected | Tracker, reference-page length and onboarding need targeted verification; do not carry the old all-page measurements forward.
I1 — Two visual systems in one product | Migration ongoing | Canonical adapters and shared hooks reduce duplication; remaining legacy fields/tables have not all been migrated.
I2 — Detail pages use four patterns for "back" and "edit" | Partial | Application same-tab navigation preserves the return view. Other detail/edit families still need comparison.
I3 — Mixed spelling and naming | Improved; glossary sign-off remains | Frontend naming and backend proposals use a consistent glossary. Proper names and user-authored content must not be rewritten globally.
I4 — A few elements stay light in dark mode | Not fully re-inspected | Targeted dark screenshots exist; there is no fresh whole-portal dark-mode certification.
A1 — No page titles, and two main headings on 47 pages | Historical improvement; no new full sweep | The old v3 source records title/heading fixes. Verify current routes and new Finance pages with a fresh semantic sweep before closure.
A2 — Low contrast on 14 pages | Historical improvement; recheck themes | The old v3 source records contrast fixes. No new full WCAG contrast audit was performed for this PDF.
A3 — Buttons and links without a name | Historical improvement; keep keyboard testing | The old v3 source records accessible-name fixes. Current drawer and chart tab focus were tested; all forms still need a fresh sweep.
A4 — Small tap targets on lists and forms | Partial / real-device checks remain | Responsive actions and shared controls improved. Touch targets, software keyboards and screen readers require a release pass.

## Appendix B. Release checks and retained sources

- Inspect the previously unvisited pages and permission-denied/expired-session states.
- Verify all-current headings, accessible names, contrast and touch targets; do not repeat the old all-pages axe result as a current claim.
- Confirm search, filtering, totals and sorting against a safe real backend and a larger dataset.
- Check upload failure/retry/cancellation with the actual storage provider, not only injected local responses.
- Verify Finance overview and queue are distinct, money values keep their original currency, and financial actions are scoped correctly.
- Run the agreed release checks and record commit, environment, role, browser and fixture details.

### Editable sources

- Current document: docs/unibexs-ux-audit-v1.md. Print source: docs/reports/unibexs-ux-audit-v1.html.
- Original v1 source: docs/archive/unibexs-ux-audit-v1-2026-11-10.md. Older draft/v3 Markdown remains historical source.
- Current follow-up register: audit-evidence/findings.json. Browser evidence and verification scripts remain in audit-evidence.
- Separate backend proposal: docs/unibexs-backend-and-brand-voice.md and backend-voice-audit mapping data.
- Build instructions and cleanup record: docs/reports/README.md and cleanup-log.md.
