# Unibexs backend and brand voice

Review edition • 23 November 2026

**Purpose:** agree the human-readable stage names, status labels, next-action instructions and notification wording before implementation.

**Review status:** proposals only. Backend source, permissions, workflow transitions and financial records have not been changed.

**Coverage:** 5 stages • 52 statuses • 105 source next-action entries • 13 in-app notification types • 7 workflow email families.

## 1. Decision summary

Use one Unibexs voice for Advisors across the tracker, filters, instructions, notifications and emails. Keep technical identifiers and workflow behavior stable. The complete mappings are in the appendices; reviewers can focus first on the decisions and rollout plan in this main section.

The preferred delivery is a backend presentation map keyed by existing codes. Renaming stored `name` columns is possible only after the name-dependent lookups and live records have been checked. This is not a safe global find-and-replace.

- Advisors hear **Unibexs** for staff actions. They do not need internal staff job titles or a team label.
- Use **Advisor**, **university**, **program**, **enrollment**, **eVAL** and **e-Visa** consistently, subject to product approval. Staff views retain accountable actor identities where appropriate.
- Describe the actual state. Ready for payout does not mean a payout has begun; a recorded payout does not prove the Advisor received it.
- Keep codes, UUIDs, actors, transition edges, role permissions, document requirements and ledger values unchanged.
- No application Draft status, autosave promise or Save draft action is proposed.

### Decisions required before implementation


Decision | Recommended outcome | Why it matters
--- | --- | ---
Brand identity | Use Unibexs for staff in Advisor-facing copy. | Backend team naming and frontend rewrites currently differ.
Glossary | Approve the current app’s university / program / enrollment spelling. | An older naming proposal uses a different glossary.
Financial status | Ready for Advisor payout for COMMISSION_READY. | Avoid claiming a payout is already in progress or will happen shortly.
Action ownership | Resolve enrollment, rejection and completion edge cases separately from copy. | Actor metadata alone is not a complete permission or task model.
Seed baseline | Use prod-seed.json for the mapping and inspect each environment before rollout. | The secondary seed contains a different workflow.
Notifications | Approve recipient-specific titles, bodies and valid CTA destinations. | One generic replacement can hide staff accountability or link to the wrong role area.

## 2. Evidence and confidence

The mapping baseline is backend `6da44ae2`. The six workflow/notification source files were rechecked against current backend `8060880b` on 23 November 2026; none of those files changed. Other backend finance work has changed since the baseline and is outside this naming review.


Source / check | Result | Limit
--- | --- | ---
Primary workflow seed | 5 stages, 52 statuses, 105 action entries. | Seed contents are not proof of live database contents.
Action linkage | 103 entries match primary seeded statuses; 2 do not. | Resolve unmatched live records before remapping or deleting anything.
Secondary seed | 48 statuses, 95 actions; 5 codes exist only there. | Do not replay the older-shaped seed over the current workflow.
Notification producers | All 13 in-app types and 7 workflow email families mapped. | Brevo-hosted template HTML and received emails were not inspected.
Static mapping checks | Counts, unique keys, actor preservation and text lengths pass. | Backend tests, migrations and live API journeys were not run.

### What was not verified

Production database labels, live migration behavior, deployed response shapes, delivery/receipt of real emails, actual Finance permission denial and all historical notification payloads remain unverified. No real invitation, payment, document upload or database write was performed for this report.

## 3. Naming rules and important refinements


Use | Avoid | Reason
--- | --- | ---
Waiting for university payment | Invoiced to the university without invoice evidence | A state label should not claim an action that the system did not verify.
Ready for Advisor payout | Commission being paid / will be sent shortly | The university payment is recorded; the Advisor payout is not yet recorded.
Commission receipt to confirm | Commission received and confirmed before confirmation | Keep payout recording distinct from receipt confirmation.
Waiting for student arrival | Student travelling | A planned arrival date is not travel evidence.
Unibexs handling EMGS submission | Submitted to EMGS without confirmation | The current instruction still describes submission work.
Upload the requested documents | Partner must upload / internal stage numbers | Give the Advisor a clear task in the app’s vocabulary.

### Keep lifecycle separate


Unchanged lifecycle code | Display label | Important boundary
--- | --- | ---
active | Active | Not a stage or permission grant.
hold | On hold | Show the recorded reason where permitted.
cancel | Cancelled | Do not imply every role can reactivate it.
pending_intake | Waiting for intake | Not a saved application draft.

## 4. Workflow decisions and migration risks


Priority / effort | Verified issue | Review decision
--- | --- | ---
High / Medium | Two actions reference Upload visa stage documents, absent from the primary seed. | That name exists as VISA_PARTNER_UPLOAD in the secondary seed. Inspect live usage, then explicitly remap or retire the rows.
High / Large | Stage upsert and action linking depend on human names. Some API commission checks also compare literal names. | Remove or adapt those dependencies before changing name columns. Preserve existing stage/status IDs.
High / Medium | ENROLLMENT_ISSUE has actor 3 but Advisor instructions ask for proof. | Verify available document actions before approving the final instruction; do not change permissions through a copy task.
High / Medium | Rejection and completion states still have seeded actors. | Reading a rejection reason is not a reopen permission. Complete must not show a false Action needed badge.
High / Medium | Financial labels can overstate recorded events. | Keep university payment, Advisor payout and confirmed receipt as distinct milestones. Finance retains financial action permissions.
Medium / Medium | Six explicit transient states and four stage-advance states do not rest as normal queue states. | Retain history labels; show actual resolved states in current screens. Keep distinct IDs even when labels match.
Medium / Medium | Historic notifications retain stored copy; metadata masking does not rewrite titles/bodies. | Use an audience-aware presenter and a conservative versioned fallback; do not bulk-rewrite user-authored text.

### Secondary-only states

The following codes are present only in the secondary seed. They are not automatically added to the 52-state proposal. Each requires a live-record and migration decision.


Stage | Secondary-only code | Current name
--- | --- | ---
PARTNER_COMMISSION_INVOICING | COMMISSION_DISPUTED | Commission Disputed
PARTNER_COMMISSION_INVOICING | INVOICE_ISSUE | Invoice Issue
PARTNER_COMMISSION_INVOICING | INVOICING_STARTED | Invoicing Started
PARTNER_COMMISSION_INVOICING | ISSUE_RESPONSE_RECEIVED | Issue Response Received
VISA_PROCESSING | VISA_PARTNER_UPLOAD | Upload visa stage documents

## 5. Notification and email policy

The same approved stage and status map should supply notification labels. Resolve the event-time status from stable codes; an old event must not be rewritten to claim the application is still in that state today. Action badges and task CTAs must check current permitted actions.

- **Advisor audience:** use Unibexs for staff actors. Preserve permitted own-agency identities. User-authored messages and notes remain unchanged.
- **Staff audience:** retain the accountable actor or Advisor name. Do not hide responsibility behind the brand label.
- **Truthful events:** an upload is not approval; verified email is not profile approval; a commission adjustment is not a payout.
- **Valid destinations:** resolve Admin, Reviewer, Account manager and Finance links according to effective permissions. Existing signup emails use an Admin link for Reviewers as well; this needs correction.
- **Delivery compatibility:** keep event keys, IDs, recipients, read/unread state, pagination, deduplication keys, retries and transaction boundaries unchanged.
- **Payload availability:** the proposed placeholders describe a presentation contract. Resolve values through authorized context or omit unavailable details; do not add data access merely for richer copy.

## 6. Implementation and release plan


Sequence | Work | Exit criterion
--- | --- | ---
1. Approve | Review the stage/status map, both instruction sets, notification templates and glossary. | Unmatched rows and action-owner decisions have an explicit disposition.
2. Preflight | Inspect a safe database for code/ID uniqueness, legacy names and dependent rows. | Existing UUIDs, references, counts and before-state labels are recorded.
3. Prepare compatibility | Prefer code-keyed display labels; remove name-dependent control lookups before any stored rename. | Old clients and seed operations have a tested compatibility path.
4. Apply deliberately | Use a new reviewed migration or approved data-change process where needed. | Only approved presentation fields change; no permissions, transitions or ledger changes.
5. Synchronize | Update approved seeds, generator inputs, frontend aliases and notification renderers together. | Tracker, list, filter, detail, history and email agree on labels.
6. Verify and release | Run backend tests, migration checks and controlled role/channel journeys. | Financial invariants, recipient scope, IDs and delivery deduplication remain intact.

### Rollback

Restore prior labels by the same IDs and keep the old response shape where clients need it. Do not roll back financial records, permissions or transition decisions as a copy rollback. Do not replay all historic notification events or resend queued mail blindly.

## 7. Acceptance checklist

- 5 stage rows and 52 status rows retain their codes, order and identity.
- All 105 action entries are accounted for: 103 mapped and 2 explicitly held for investigation.
- Advisor-facing proposed instructions contain no internal Account Manager, Admin or Partner role names.
- Proposed status text fits 100 characters and next-action text fits 255 characters.
- Automatic transitions render their actual resolved state; terminal states create no false task.
- Finance operations still use the permitted Finance endpoints and preserve currency, amount and duplicate guards.
- All 13 in-app types and 7 email families are tested for audience, missing values, historic events, valid links and money formatting.
- Live behavior and database migration checks are completed before treating this proposal as release-ready.

## Appendix A. All five stage names


Unchanged code | Current backend name | Proposed name
--- | --- | ---
APPLICATION_REVIEW | Application Review | Unibexs review
OFFER_LETTER | Offer Letter | University and offer
VISA_PROCESSING | Visa Processing | Visa
STUDENT_ARRIVAL_ENROLLMENT | Student Arrival & Enrollment | Arrival and enrollment
PARTNER_COMMISSION_INVOICING | Partner Commission Invoicing | Commission

## Appendix B1. Status names — Unibexs review

Frontend wording differences are summarized in Section 3. Codes, actors and control flags remain unchanged.

### NEW

**Current:** New Application

**Proposed:** Waiting for Unibexs review

### UNDER_REVIEW

**Current:** Under Review by Account Manager

**Proposed:** Under review by Unibexs

### CORRECTION_REQUESTED

**Current:** Correction Requested by Account Manager

**Proposed:** Corrections requested by Unibexs

### APPROVED

**Current:** Approved

**Proposed:** Approved by Unibexs

**Review note:** Use sentence case and the current Unibexs/Advisor glossary. Keep workflow rules unchanged. Stage-advance flag is set: current screens should render the resulting status; retain this label for history.

### REJECTED

**Current:** Rejected

**Proposed:** Rejected by Unibexs

**Review note:** Rejection outcome. Do not infer an application action from seeded actor 3.

## Appendix B2. Status names — University and offer

Frontend wording differences are summarized in Section 3. Codes, actors and control flags remain unchanged.

### APPROVED_FROM_STAGE_1

**Current:** Approved (from Stage 1)

**Proposed:** Unibexs preparing submission

### SENT_TO_UNIVERSITY

**Current:** Sent to University

**Proposed:** With the university

### UNI_REQ_CORRECTIONS

**Current:** University Requested Corrections

**Proposed:** University needs documents

### PROGRAM_CHANGE_SUGGESTED

**Current:** Program Change Suggested

**Proposed:** Program change suggested

### UNIVERSITY_APPROVED

**Current:** University Approved

**Proposed:** Offer received

**Review note:** Automatic transition to WAITING_FOR_PAYMENT; do not add a separate Advisor pay action here.

### WAITING_FOR_PAYMENT

**Current:** Waiting for Payment

**Proposed:** Visa fee to pay

### PAYMENT_SUBMITTED

**Current:** Payment Submitted

**Proposed:** Payment under review by Unibexs

### PAYMENT_APPROVED

**Current:** Payment Approved

**Proposed:** Payment approved by Unibexs

### OFFER_LETTER_FORMS_APPROVED

**Current:** Offer Letter Forms Approved

**Proposed:** Offer forms approved by Unibexs

**Review note:** Use sentence case and the current Unibexs/Advisor glossary. Keep workflow rules unchanged. Stage-advance flag is set: current screens should render the resulting status; retain this label for history.

### APPLICATION_FORM_REJECTED

**Current:** Application Form Rejected

**Proposed:** Application form to fix

### APPLICATION_FORM_2_REJECTED

**Current:** Application Form 2 Rejected

**Proposed:** Application form 2 to fix

### HEALTH_DECLARATION_REJECTED

**Current:** Health Declaration Rejected

**Proposed:** Health declaration to fix

### SIGNED_OFFER_LETTER_REJECTED

**Current:** Signed Offer Letter Rejected

**Proposed:** Signed offer letter to fix

### ENGLISH_FORM_REJECTED

**Current:** English Form Rejected

**Proposed:** English form to fix

### PAYMENT_REJECTED

**Current:** Payment Rejected

**Proposed:** Payment receipt to fix

### REJECTED_BY_UNIVERSITY

**Current:** Rejected by University

**Proposed:** Rejected by the university

**Review note:** Seed actor is Advisor (2), but this is a rejection outcome. Reading the reason is not permission to reopen or change status.

## Appendix B3. Status names — Visa

Frontend wording differences are summarized in Section 3. Codes, actors and control flags remain unchanged.

### VISA_DOCUMENTS_UNDER_REVIEW

**Current:** Visa documents under review

**Proposed:** Visa documents under review by Unibexs

### VISA_DOCUMENTS_REUPLOAD_REQUIRED

**Current:** Visa documents re-upload required

**Proposed:** Visa documents to fix

### SUBMIT_TO_EMGS

**Current:** Submit application to EMGS

**Proposed:** Unibexs handling EMGS submission

**Review note:** Current instruction still describes submission work. Avoid claiming externally acknowledged submission without evidence.

### IMMIGRATION_REQUESTED_DOCUMENTS

**Current:** Immigration Requested Documents

**Proposed:** EMGS needs documents

### EVAL_READY

**Current:** Eval Ready

**Proposed:** eVAL to upload

**Review note:** Automatic transition to EVAL_PARTNER_UPLOAD. No seeded Advisor next-action row exists for this transient state.

### EVAL_PARTNER_UPLOAD

**Current:** Upload EMGS eval

**Proposed:** eVAL to upload

### EVAL_UNDER_REVIEW

**Current:** Eval under review

**Proposed:** eVAL under review by Unibexs

### EVAL_REUPLOAD_REQUIRED

**Current:** Eval re-upload required

**Proposed:** eVAL to fix

### EVAL_APPROVED

**Current:** Eval approved

**Proposed:** eVAL approved by Unibexs

**Review note:** Use sentence case and the current Unibexs/Advisor glossary. Keep workflow rules unchanged. Stage-advance flag is set: current screens should render the resulting status; retain this label for history.

### VISA_REJECTED

**Current:** Visa Rejected

**Proposed:** Visa rejected

## Appendix B4. Status names — Arrival and enrollment

Frontend wording differences are summarized in Section 3. Codes, actors and control flags remain unchanged.

### WAITING_PARTNER_CONFIRM_ARRIVAL_DATE

**Current:** Waiting Partner to confirm arrival date

**Proposed:** Arrival date to confirm

### AWAITING_ARRIVAL

**Current:** Awaiting Arrival

**Proposed:** Waiting for student arrival

**Review note:** An arrival plan is not proof the student is travelling. Use a waiting label.

### E_VISA_REQUIRED

**Current:** E-visa required for student

**Proposed:** e-Visa to upload

**Review note:** Automatically resolves to upload or review depending on existing documents.

### E_VISA_PARTNER_UPLOAD

**Current:** Upload e-visa

**Proposed:** e-Visa to upload

### E_VISA_UNDER_REVIEW

**Current:** E-visa under review

**Proposed:** e-Visa under review by Unibexs

### E_VISA_REUPLOAD_REQUIRED

**Current:** E-visa re-upload required

**Proposed:** e-Visa to fix

### E_VISA_APPROVED

**Current:** E-visa approved

**Proposed:** e-Visa approved by Unibexs

**Review note:** Returns to a previous arrival state; render the actual resulting state, not a hard-coded destination.

### ARRIVAL_CONFIRMED

**Current:** Arrival Confirmed

**Proposed:** Unibexs verifying enrollment

### ARRIVAL_EXTRA_DOCS_REQUIRED

**Current:** Extra arrival documents required

**Proposed:** Arrival documents to upload

**Review note:** Automatically resolves to upload or review depending on existing documents.

### ARRIVAL_EXTRA_DOCS_UPLOAD

**Current:** Upload extra arrival documents

**Proposed:** Arrival documents to upload

### ARRIVAL_EXTRA_DOCS_UNDER_REVIEW

**Current:** Extra arrival documents under review

**Proposed:** Arrival documents under review by Unibexs

### ARRIVAL_EXTRA_DOCS_REUPLOAD

**Current:** Extra arrival documents re-upload required

**Proposed:** Arrival documents to fix

### ARRIVAL_EXTRA_DOCS_APPROVED

**Current:** Extra arrival documents approved

**Proposed:** Arrival documents approved by Unibexs

**Review note:** Returns to a previous arrival state; render the actual result.

### ENROLLMENT_VERIFIED

**Current:** Enrollment Verified

**Proposed:** Enrollment verified by Unibexs

**Review note:** Use sentence case and the current Unibexs/Advisor glossary. Keep workflow rules unchanged. Stage-advance flag is set: current screens should render the resulting status; retain this label for history.

### ENROLLMENT_ISSUE

**Current:** Enrollment Issue

**Proposed:** Enrollment needs attention

**Review note:** Decision required: seed actor is Account manager (3), while Advisor guidance requests proof. Verify document-upload permissions and action-owner behavior before approving this instruction.

## Appendix B5. Status names — Commission

Frontend wording differences are summarized in Section 3. Codes, actors and control flags remain unchanged.

### AWAITING_COMMISSION

**Current:** Awaiting Commission

**Proposed:** Waiting for university payment

**Review note:** Do not claim an invoice was issued solely from this status; university payment timing is not guaranteed.

### COMMISSION_READY

**Current:** Commission Ready

**Proposed:** Ready for Advisor payout

**Review note:** University payment recorded; Advisor payout not yet recorded. Avoid being paid or will be sent shortly.

### COMMISSION_PAID

**Current:** Commission Paid

**Proposed:** Commission receipt to confirm

**Review note:** Payout recorded; Advisor confirmation still pending. Do not equate a recorded payout with confirmed bank receipt.

### DISPUTE_ISSUE_RECEIVED

**Current:** Dispute Issue Received

**Proposed:** Dispute under review by Unibexs

### DISPUTE_RESPONSE_RECEIVED

**Current:** Dispute Response Received

**Proposed:** Dispute reply to review

### APPLICATION_COMPLETE

**Current:** Application Complete

**Proposed:** Complete

**Review note:** Terminal completion. Seed actor 3 must not produce an Action needed badge.

## Appendix C1. Next-action text — Unibexs review

All current source entries for this stage are included. Source actor 2 means Advisor; actor 3 means staff guidance, not a grant of financial permissions.

### NEW


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application submitted successfully. Account Manager will review the application shortly. | Application submitted. Unibexs will review it.
Staff (actor 3) | Review submitted application and either approve or request corrections. | Review the submitted application.

### UNDER_REVIEW


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Account Manager is reviewing the submitted application. | Unibexs is reviewing the application.
Staff (actor 3) | Complete application review and approve or request corrections. | Complete the review and approve, reject or request corrections as permitted.

### CORRECTION_REQUESTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review requested corrections and upload the required documents. | Review the corrections requested by Unibexs and upload the required documents.
Staff (actor 3) | Wait for Partner to upload the requested documents. | Wait for the Advisor to upload the requested documents.

### APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application approved successfully. The application will now move to university submission. | Unibexs approved the application. Follow the current university-submission step.
Staff (actor 3) | Prepare application documents for university submission. | Continue to the current university-submission step.

### REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application was rejected. Review the rejection reason for more details. | Unibexs rejected the application. Open it to read the reason.
Staff (actor 3) | Application rejected. Ensure rejection reason is visible to Partner. | Check that the rejection reason is clear to the Advisor.

## Appendix C2. Next-action text — University and offer

All current source entries for this stage are included. Source actor 2 means Advisor; actor 3 means staff guidance, not a grant of financial permissions.

### APPROVED_FROM_STAGE_1


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Account Manager is preparing the application for university submission. | Unibexs is preparing the application for submission to the university.
Staff (actor 3) | Prepare and submit application documents to the university. | Prepare and submit the application to the university.

### SENT_TO_UNIVERSITY


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application submitted successfully. University is now reviewing the application. | The application is with the university for review.
Staff (actor 3) | Wait for university response and update the application accordingly. | Wait for the university’s response and update the application.

### UNI_REQ_CORRECTIONS


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the requested or updated documents required by the university. | Upload the documents or corrections requested by the university.
Staff (actor 3) | Review uploaded corrections and resubmit to the university. | Wait for the Advisor’s corrections, then review and resubmit them to the university.

### PROGRAM_CHANGE_SUGGESTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the suggested program change and choose whether to accept or reject it. | Review the suggested program change and accept or reject it.
Staff (actor 3) | Wait for Partner decision regarding the suggested program change. | Wait for the Advisor to accept or reject the program change.

### UNIVERSITY_APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Congratulations! Offer letter is ready. Pay the required visa-related fees and upload the payment receipt. | The university issued an offer. Follow the current visa-fee payment step.
Staff (actor 3) | University approved the application. Wait for Partner payment submission. | Follow the current visa-fee payment step; do not stop at this automatic status.

### WAITING_FOR_PAYMENT


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Congratulations! Offer letter is ready. Pay the required visa-related fees and upload the payment receipt. | Pay the required visa fee and upload the payment receipt.
Staff (actor 3) | University approved the application. Wait for Partner payment submission. | Wait for the Advisor to upload the visa-fee payment receipt.

### PAYMENT_SUBMITTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Payment receipt submitted successfully. Awaiting Account Manager verification. | Payment receipt uploaded. Unibexs is reviewing it.
Staff (actor 3) | Verify uploaded receipt and confirm payment amount. | Verify the payment receipt and amount.

### PAYMENT_APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Payment verified — application advancing to Visa Processing | Unibexs approved the payment. Follow the current visa step.
Staff (actor 3) | Approve payment to advance application to Visa Processing | Follow the current visa step after payment approval.

### PAYMENT_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Payment receipt was rejected. Review the issue and upload a valid receipt. | Review the issue with the payment receipt and upload a valid receipt.
Staff (actor 3) | Review corrected payment receipt after re-upload. | Wait for a corrected payment receipt, then review it.

### OFFER_LETTER_FORMS_APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | All requested offer letter forms reviewed and approved — application advancing to Visa Processing | Unibexs approved the requested offer forms. Follow the current visa step.
Staff (actor 3) | Review submitted offer letter forms and approve to advance application to Visa Processing | Follow the current visa step after the offer forms are approved.

### APPLICATION_FORM_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application form was rejected. Review the issue and upload a corrected version. | Review the issue with the application form and upload a corrected version.
Staff (actor 3) | Review corrected application form after re-upload. | Wait for the corrected application form, then review it.

### APPLICATION_FORM_2_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application form 2 was rejected. Review the issue and upload a corrected version. | Review the issue with application form 2 and upload a corrected version.
Staff (actor 3) | Review corrected application form 2 after re-upload. | Wait for corrected application form 2, then review it.

### HEALTH_DECLARATION_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Health declaration form was rejected. Review the issue and upload a corrected version. | Review the issue with the health declaration and upload a corrected version.
Staff (actor 3) | Review corrected health declaration form after re-upload. | Wait for the corrected health declaration, then review it.

### SIGNED_OFFER_LETTER_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Signed offer letter was rejected. Review the issue and upload a corrected version. | Review the issue with the signed offer letter and upload a corrected version.
Staff (actor 3) | Review corrected signed offer letter after re-upload. | Wait for the corrected signed offer letter, then review it.

### ENGLISH_FORM_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | English form was rejected. Review the issue and upload a corrected version. | Review the issue with the English form and upload a corrected version.
Staff (actor 3) | Review corrected English form after re-upload. | Wait for the corrected English form, then review it.

### REJECTED_BY_UNIVERSITY


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Application was rejected by the university. Review the rejection reason for more details. | The university rejected the application. Open it to read the reason.
Staff (actor 3) | University rejected the application. Close the application or provide further guidance if needed. | Review the university’s rejection reason and provide guidance as permitted.

**Review required:** confirm the actual available action before approving this wording. Do not infer permission from an actor integer.

## Appendix C3. Next-action text — Visa

All current source entries for this stage are included. Source actor 2 means Advisor; actor 3 means staff guidance, not a grant of financial permissions.

### UNMATCHED: Upload visa stage documents


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the required visa documents to continue the visa process. | Upload the required visa documents.
Staff (actor 3) | Wait for Partner to upload all required visa documents. | Wait for the Advisor to upload the required visa documents.

**Hold for review:** no primary seeded status matches these two entries. Do not attach them to a guessed code.

### VISA_DOCUMENTS_UNDER_REVIEW


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Account Manager is reviewing the uploaded visa documents. | Unibexs is reviewing the visa documents.
Staff (actor 3) | Review uploaded visa documents and either approve or request re-upload. | Review the visa documents and approve or request corrections.

### VISA_DOCUMENTS_REUPLOAD_REQUIRED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the requested changes and re-upload the required visa documents. | Review the requested changes and upload the corrected visa documents.
Staff (actor 3) | Wait for Partner to re-upload the requested visa documents. | Wait for the Advisor to upload corrected visa documents.

### SUBMIT_TO_EMGS


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Visa application is being submitted to EMGS or the university visa team. | Unibexs is handling submission to EMGS or the university visa team.
Staff (actor 3) | Submit student visa documents to EMGS or the university visa team. | Handle submission to EMGS or the university visa team and record the next supported step.

### IMMIGRATION_REQUESTED_DOCUMENTS


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the requested or updated documents required by EMGS. | Upload the documents requested by EMGS.
Staff (actor 3) | Review uploaded documents and continue the EMGS submission process. | Wait for the requested documents, then continue the EMGS process.

### EVAL_READY


Audience | Current instruction | Proposed instruction
--- | --- | ---
Staff (actor 3) | Confirm eVAL availability and move application to eVAL upload. | Continue to the current eVAL upload step; this status advances automatically.

### EVAL_PARTNER_UPLOAD


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the EMGS eVAL document. | Upload the EMGS eVAL document.
Staff (actor 3) | Wait for Partner to upload the EMGS eVAL document. | Wait for the Advisor to upload the EMGS eVAL document.

### EVAL_UNDER_REVIEW


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Account Manager is reviewing the uploaded eVAL document. | Unibexs is reviewing the eVAL document.
Staff (actor 3) | Review uploaded eVAL document and either approve or request re-upload. | Review the eVAL and approve or request corrections.

### EVAL_REUPLOAD_REQUIRED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the requested changes and re-upload the required eVAL document. | Review the requested changes and upload a corrected eVAL document.
Staff (actor 3) | Wait for Partner to re-upload the requested eVAL document. | Wait for the Advisor to upload a corrected eVAL.

### EVAL_APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | eVAL approved successfully. Application will now move to the arrival stage. | Unibexs approved the eVAL. Follow the current arrival step.
Staff (actor 3) | Move application to Student Arrival stage. | Continue to the current arrival step after eVAL approval.

### VISA_REJECTED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Visa application was rejected. Review the rejection reason for more details. | The visa application was rejected. Open it to read the reason.
Staff (actor 3) | Review visa rejection reason and close or escalate the case if needed. | Review the visa rejection reason and close or escalate the case as permitted.

## Appendix C4. Next-action text — Arrival and enrollment

All current source entries for this stage are included. Source actor 2 means Advisor; actor 3 means staff guidance, not a grant of financial permissions.

### WAITING_PARTNER_CONFIRM_ARRIVAL_DATE


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Submit planned arrival date and upload the flight ticket. | Confirm the planned arrival date and upload the flight ticket.
Staff (actor 3) | Wait for Partner to confirm student arrival details. | Wait for the Advisor to confirm the arrival date and flight details.

### AWAITING_ARRIVAL


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Wait for student arrival confirmation. | Confirm the student’s arrival when they arrive.
Staff (actor 3) | Wait for student arrival confirmation from Partner. | Wait for the Advisor to confirm the student’s arrival.

### E_VISA_REQUIRED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the required e-visa document. | Follow the current e-Visa upload step.
Staff (actor 3) | Wait for Partner to upload the required e-visa document. | Follow the resolved e-Visa upload or review step.

### E_VISA_PARTNER_UPLOAD


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the student e-visa document. | Upload the student’s e-Visa.
Staff (actor 3) | Wait for Partner to upload e-visa document. | Wait for the Advisor to upload the e-Visa.

### E_VISA_UNDER_REVIEW


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Account Manager is reviewing the uploaded e-visa document. | Unibexs is reviewing the e-Visa.
Staff (actor 3) | Review uploaded e-visa document and either approve or request re-upload. | Review the e-Visa and approve or request corrections.

### E_VISA_REUPLOAD_REQUIRED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the requested changes and re-upload the e-visa document. | Review the requested changes and upload a corrected e-Visa.
Staff (actor 3) | Wait for Partner to re-upload the e-visa document. | Wait for the Advisor to upload a corrected e-Visa.

### E_VISA_APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | E-visa approved successfully. Application will continue to the arrival stage. | Unibexs approved the e-Visa. Follow the current arrival step.
Staff (actor 3) | Return application to the previous arrival step. | Resume the arrival step recorded before the e-Visa request.

### ARRIVAL_CONFIRMED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Student arrival confirmed successfully. | Arrival confirmed. Unibexs is checking enrollment with the university.
Staff (actor 3) | Verify student enrollment and first payment with the university. | Verify enrollment and the required first-payment evidence with the university.

### ARRIVAL_EXTRA_DOCS_REQUIRED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the requested arrival documents to continue the process. | Follow the current arrival-document upload step.
Staff (actor 3) | Wait for Partner to upload the requested arrival documents. | Follow the resolved arrival-document upload or review step.

### ARRIVAL_EXTRA_DOCS_UPLOAD


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Upload the requested arrival documents. | Upload the requested arrival documents.
Staff (actor 3) | Wait for Partner to upload the requested arrival documents. | Wait for the Advisor to upload the requested arrival documents.

### ARRIVAL_EXTRA_DOCS_UNDER_REVIEW


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Account Manager is reviewing the uploaded arrival documents. | Unibexs is reviewing the arrival documents.
Staff (actor 3) | Review uploaded arrival documents and either approve or request re-upload. | Review the arrival documents and approve or request corrections.

### ARRIVAL_EXTRA_DOCS_REUPLOAD


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the requested changes and re-upload the required arrival documents. | Review the requested changes and upload the corrected arrival documents.
Staff (actor 3) | Wait for Partner to re-upload the requested arrival documents. | Wait for the Advisor to upload corrected arrival documents.

### ARRIVAL_EXTRA_DOCS_APPROVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Arrival documents approved successfully. Application will continue to the arrival process. | Unibexs approved the arrival documents. Follow the current arrival step.
Staff (actor 3) | Return application to the arrival stage. | Resume the arrival step recorded before the document request.

### ENROLLMENT_VERIFIED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Enrollment verified successfully. Commission process will begin shortly. | Unibexs verified enrollment. Follow the current commission step.
Staff (actor 3) | Start Partner commission process. | Continue to the current commission step after enrollment verification.

### ENROLLMENT_ISSUE


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the enrollment issue and upload the requested proof or documents. | Review the enrollment issue and provide any proof requested by Unibexs.
Staff (actor 3) | Wait for Partner response and review uploaded enrollment proof once submitted. | Request or review enrollment proof through the permitted document workflow.

**Review required:** confirm the actual available action before approving this wording. Do not infer permission from an actor integer.

## Appendix C5. Next-action text — Commission

All current source entries for this stage are included. Source actor 2 means Advisor; actor 3 means staff guidance, not a grant of financial permissions.

### AWAITING_COMMISSION


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Commission invoicing process has started. Payment timelines depend on the university and may take time. | Unibexs is waiting for the university’s commission payment. Timing depends on the university.
Staff (actor 3) | Record the university's payment once received to move this to Commission Ready. | Finance records the university payment when received; Account managers monitor and follow up.

### COMMISSION_READY


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Commission is ready and will be sent shortly. | Unibexs has recorded the university payment. Your commission is ready for payout.
Staff (actor 3) | Record the payout to send commission to Partner. | Finance records the Advisor payout; Account managers monitor its progress.

### COMMISSION_PAID


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Confirm commission receipt or raise a dispute if something's wrong. | Confirm receipt of your commission, or raise a dispute if there is a problem.
Staff (actor 3) | Wait for Partner to confirm receipt or raise a dispute. | Wait for the Advisor to confirm receipt or raise a dispute.

### DISPUTE_ISSUE_RECEIVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Dispute submitted successfully. Awaiting Admin review. | Unibexs is reviewing your commission dispute.
Staff (actor 3) | Review the dispute and resolve it - no issue, or record a correction. | Finance reviews and resolves the dispute, recording a corrected payout when needed.

### DISPUTE_RESPONSE_RECEIVED


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Review the Admin's response and confirm commission receipt, or dispute again if unresolved. | Review the Unibexs response. Confirm receipt, or dispute again if the issue is unresolved.
Staff (actor 3) | Wait for Partner to confirm receipt or dispute again. | Wait for the Advisor to confirm receipt or dispute again.

### APPLICATION_COMPLETE


Audience | Current instruction | Proposed instruction
--- | --- | ---
Advisor | Commission received and confirmed successfully. Application completed. | This application is complete. No further action is required.
Staff (actor 3) | Application completed successfully. No further action required. | No further action is required.

**Review required:** confirm the actual available action before approving this wording. Do not infer permission from an actor integer.

## Appendix D. In-app notification mappings

Current examples are readable source templates with placeholders, not real user messages. Alternative variants are identified below. Proposed audience variants do not add recipients.

### application_stage_changed

**Current title / subject:** Application status updated / Status: {raw_status_name}; Stage: {raw_stage_name}

**Current message:** No body when prior state is unavailable. / Changed from {' / '.join(prev)}

**Proposed Advisor title:** Application updated

**Proposed Advisor message:** Unibexs updated {student_name}’s application to {status_label}.

**Proposed Staff title:** Application updated

**Proposed Staff message:** {actor_name} updated {student_name}’s application to {status_label}.

**CTA:** Open application, only when available to this recipient.

**Review note:** Use the approved stage/status code map. Preserve event-time from/to codes; an old notification describes that event, not necessarily the current state. Only add action-needed guidance after checking current permitted actions.

**Source:** app/services/notification_service.py:172

### application_lifecycle_changed

**Current title / subject:** Application lifecycle status updated

**Current message:** Status changed from {old_status_label} to {new_status_label} / {body} Reason: {reason}

**Proposed Advisor title:** Application {lifecycle_label}

**Proposed Advisor message:** {student_name}’s application is now {lifecycle_label}. Open the application to review the details.

**Proposed Staff title:** Application {lifecycle_label}

**Proposed Staff message:** {actor_name} changed {student_name}’s application to {lifecycle_label}.

**CTA:** Open application, only when available to this recipient.

**Review note:** Use Active / On hold / Cancelled / Waiting for intake from the lifecycle map, not stage labels. Render recorded reasons as quoted user content where authorized; do not imply all roles can reactivate a cancelled application.

**Source:** app/services/notification_service.py:297

### correction_request_updated

**Current title / subject:** Correction request updated: {current_status_name}

**Current message:** New documents requested: {document_names}; Reason updated (when applicable)

**Proposed Advisor title:** Corrections updated

**Proposed Advisor message:** Unibexs updated the corrections for {student_name}’s application. Review the changes in the application.

**Proposed Staff title:** Correction request updated

**Proposed Staff message:** {actor_name} updated the correction request for {student_name}’s application.

**CTA:** Review corrections, only when available to this recipient.

**Review note:** Keep the event distinct from a status change. Show newly requested documents and reason-updated indicators only when those fields changed. The CTA is conditional on the recipient’s permitted view/action.

**Source:** app/services/notification_service.py:357

### application_message_received

**Current title / subject:** New application message

**Current message:** {message_snippet}

**Proposed Advisor title:** New message from {display_sender}

**Proposed Advisor message:** {message_snippet}

**Proposed Staff title:** New message from {sender_name}

**Proposed Staff message:** {message_snippet}

**CTA:** Open message, only when available to this recipient.

**Review note:** For an Advisor, display_sender is Unibexs for staff or the permitted own-agency identity. Keep user-authored message text unchanged; never regex-rewrite Partner, Admin or personal names inside the snippet. Preserve the current truncation and message target.

**Source:** app/services/notification_service.py:438

### manager_file_reuploaded

**Current title / subject:** Document re-uploaded by manager

**Current message:** The account manager has re-uploaded the '{doc_label}' document. / {body} Note: {note}

**Proposed Advisor title:** Document updated by Unibexs

**Proposed Advisor message:** Unibexs uploaded an updated {document_label} for {student_name}.

**Proposed Staff title:** Document updated

**Proposed Staff message:** {actor_name} uploaded an updated {document_label} for {student_name}.

**CTA:** View document, only when available to this recipient.

**Review note:** A staff re-upload is not a request for the Advisor to upload again. Keep supplied notes separate and unchanged; use actual event context for document and student labels.

**Source:** app/services/notification_service.py:485

### application_intake_updated

**Current title / subject:** Intake updated

**Current message:** The intake for {student_name or 'the student'} was changed from {old_label} to {new_label}. / {body} Note: {note}

**Proposed Advisor title:** Intake updated

**Proposed Advisor message:** Unibexs changed the intake for {student_name} from {old_intake} to {new_intake}.

**Proposed Staff title:** Intake updated

**Proposed Staff message:** {actor_name} changed the intake for {student_name} from {old_intake} to {new_intake}.

**CTA:** Open application, only when available to this recipient.

**Review note:** Keep the existing concise title. Use a shared readable intake formatter and a defined fallback for an unset old date. Include a note only when recorded; do not invent a reason.

**Source:** app/services/notification_service.py:561

### application_passport_number_changed

**Current title / subject:** Passport number changed

**Current message:** The partner changed {student_name or 'the student'}'s passport number from {old_passport_number} to {new_passport_number}.

**Proposed Advisor title:** Passport details updated

**Proposed Advisor message:** The passport details for {student_name} were updated. Open the application to review them.

**Proposed Staff title:** Passport details updated

**Proposed Staff message:** {advisor_name} updated the passport details for {student_name}.

**CTA:** Review application, only when available to this recipient.

**Review note:** Currently this producer notifies managers after the Advisor acts, so the Advisor copy is a future renderer fallback, not a request to add recipients. Avoid full passport values in notification previews; retain authorized history separately. Do not alter stored audit data as a wording change.

**Source:** app/services/notification_service.py:626

### application_document_requested

**Current title / subject:** Document requested

**Current message:** The account manager requested the '{doc_label}' document. / {body} Note: {note}

**Proposed Advisor title:** Document requested by Unibexs

**Proposed Advisor message:** Unibexs requested {document_label} for {student_name}’s application.

**Proposed Staff title:** Document requested

**Proposed Staff message:** {actor_name} requested {document_label} for {student_name}’s application.

**CTA:** Upload document, only when available to this recipient.

**Review note:** This is an any-stage document request, not necessarily a new status. Show Upload document only when that recipient may upload; otherwise use Open application. Preserve the sender’s note as quoted content.

**Source:** app/services/notification_service.py:685

### partner_document_uploaded

**Current title / subject:** Document uploaded

**Current message:** The partner uploaded the '{doc_label}' document.

**Proposed Advisor title:** Document uploaded

**Proposed Advisor message:** {display_advisor} uploaded {document_label} for {student_name}.

**Proposed Staff title:** Advisor uploaded a document

**Proposed Staff message:** {advisor_name} uploaded {document_label} for {student_name}.

**CTA:** Review document, only when available to this recipient.

**Review note:** Currently delivered to assigned/shared managers, excluding the uploading Advisor. Do not create a new Advisor delivery just to use this copy. A file upload does not imply that the document is approved.

**Source:** app/services/notification_service.py:745

### new_application

**Current title / subject:** New application created

**Current message:** A new application has been created by one of your assigned partners.

**Proposed Advisor title:** Application submitted

**Proposed Advisor message:** The application for {student_name} was submitted.

**Proposed Staff title:** New application from {advisor_name}

**Proposed Staff message:** {advisor_name} submitted an application for {student_name}.

**CTA:** Open application, only when available to this recipient.

**Review note:** In-app recipients are managers with access. Email separately has an Admin fallback. Keep that difference visible and unchanged unless product explicitly changes notification delivery. No draft terminology.

**Source:** app/services/notification_service.py:802

### partner_signed_up

**Current title / subject:** New partner sign-up: {display_name}

**Current message:** {display_name} — {type_label} from {partner.country} — just signed up. Review the registration and approve or reject it.

**Proposed Advisor title:** Advisor registration submitted

**Proposed Advisor message:** Your Advisor registration is ready for review by Unibexs.

**Proposed Staff title:** Advisor awaiting review: {advisor_name}

**Proposed Staff message:** {advisor_name} completed email verification and submitted an Advisor profile for review.

**CTA:** Review Advisor profile, only when available to this recipient.

**Review note:** Current recipients are active Admins and Reviewers, after email verification. The Advisor wording is only a fallback, not a new recipient. Do not label this person verified or approved; email verification is distinct from profile approval. The review link must respect the recipient’s role.

**Source:** app/services/notification_service.py:887

### commission_adjusted

**Current title / subject:** Commission adjustment voided / Commission adjustment recorded

**Current message:** The {discount_percent}% commission reduction was voided. Commission reverts to {currency} {base_amount}. / A {discount_percent}% commission reduction was recorded: {currency} {base_amount} → {currency} {adjusted_amount}.

**Proposed Advisor title:** Commission reduction updated

**Proposed Advisor message:** Recorded: Unibexs reduced the commission for {student_name} from {currency} {base_amount} to {currency} {adjusted_amount} ({discount_percent}%). Reversed: Unibexs reversed the {discount_percent}% reduction; commission is {currency} {base_amount}.

**Proposed Staff title:** Commission reduction updated

**Proposed Staff message:** Recorded: {actor_name} recorded a {discount_percent}% reduction from {currency} {base_amount} to {currency} {adjusted_amount}. Reversed: {actor_name} reversed that reduction.

**CTA:** View commission, only when available to this recipient.

**Review note:** Preserve recorded/voided variants explicitly. This event changes a commission calculation; it does not claim that money was paid or received. Keep exact currency and use the approved money formatter.

**Source:** app/services/notification_service.py:934

### commission_corrected

**Current title / subject:** Commission amount corrected

**Current message:** Commission corrected from {currency} {old_amount} to {currency} {new_amount}. Reason: {reason}

**Proposed Advisor title:** Commission amount corrected

**Proposed Advisor message:** Unibexs corrected the commission for {student_name} from {currency} {old_amount} to {currency} {new_amount}.

**Proposed Staff title:** Commission amount corrected

**Proposed Staff message:** {actor_name} corrected the commission for {student_name} from {currency} {old_amount} to {currency} {new_amount}.

**CTA:** View commission, only when available to this recipient.

**Review note:** Keep the correction distinct from percentage reductions and payouts. Show the recorded reason separately where authorized, without rewriting free text. Preserve amounts/currency and the financial permission model.

**Source:** app/services/notification_service.py:1010

## Appendix D. Email notification mappings

Current examples are readable source templates with placeholders, not real user messages. Alternative variants are identified below. Proposed audience variants do not add recipients.

### partner_signed_up

**Current title / subject:** New partner sign-up: {display_name}

**Current message:** {display_name} — {type_label} from {partner.country} — just signed up. Review the registration and approve or reject it.

**Proposed Staff title:** Advisor awaiting review: {advisor_name}

**Proposed Staff message:** {advisor_name} completed email verification and submitted an Advisor profile for review.

**CTA:** Review Advisor profile, only when available to this recipient.

**Review note:** Admin / Reviewer. Resolve /admin/advisors/{id} versus /reviewer/advisors/{id} per effective recipient role. Existing helper always uses Admin. Preserve the difference between email verification and profile verification.

**Source:** app/services/notification_emails.py:326

### application_submitted

**Current title / subject:** New application from {partner_name}: {student_name}

**Current message:** {partner_name} submitted a new application — {student_name}, {program_name} at {university_name}. It's ready for first review.

**Proposed Staff title:** New application: {student_name}

**Proposed Staff message:** {advisor_name} submitted an application for {student_name} to {university_name}.

**CTA:** Open application, only when available to this recipient.

**Review note:** Account manager / Admin fallback. Keep manager/shared access and the existing Admin fallback. Admin’s CTA opens the application for oversight; do not phrase it as an application action assigned to Admin.

**Source:** app/services/notification_emails.py:356

### partner_updated_application

**Current title / subject:** {student}: update from {partner_name}

**Current message:** {partner_name} {action_text} — {student}, {program_name} at {university_name}. Review it and continue.

**Proposed Staff title:** Advisor updated application: {student_name}

**Proposed Staff message:** {advisor_name} updated {student_name}’s application. Status: {status_label}.

**CTA:** Open application, only when available to this recipient.

**Review note:** Account manager / Admin fallback. Use a code-resolved event-time status label, not a raw name. Only name a specific update when the event contains it. Keep real Advisor/agency identities for staff.

**Source:** app/services/notification_emails.py:436

### manager_updated_application

**Current title / subject:** {student}: update on your application

**Current message:** {actor_name} {action_text} — {student}, {program_name}.

**Proposed Advisor title:** Application updated: {student_name}

**Proposed Advisor message:** Unibexs updated {student_name}’s application. Status: {status_label}.

**CTA:** Open application, only when available to this recipient.

**Review note:** Advisor. Append a permitted task only when needed; otherwise say No action is needed from you right now. Replace raw status names and team name; do not change recipient or delivery logic.

**Source:** app/services/notification_emails.py:525

### documents_requested

**Current title / subject:** {0} needed for {student} / {len(item_names)} items needed for {student}

**Current message:** {actor_name} requested {_join_items(item_names)} for {student}'s application. Upload to keep the application moving.

**Proposed Advisor title:** Documents requested: {student_name}

**Proposed Advisor message:** Unibexs requested {document_names} for {student_name}’s application. Open the application to upload the requested documents.

**CTA:** Upload documents, only when available to this recipient.

**Review note:** Advisor. Keep singular/plural document wording and actual document names. Preserve document IDs in deduplication keys; do not imply a deadline or a rejection unless recorded.

**Source:** app/services/notification_emails.py:485

### application_lifecycle_changed

**Current title / subject:** {student_name} — application {label}

**Current message:** {actor_name} {verb}. Open it to see the details.

**Proposed Advisor title:** Application {lifecycle_label}: {student_name}

**Proposed Advisor message:** Unibexs updated {student_name}’s application to {lifecycle_label}. Open it to review the details.

**CTA:** Open application, only when available to this recipient.

**Review note:** Advisor. Use the separate lifecycle label map. Keep reason text separate and permitted; no automatic promise that a cancelled application can be resumed.

**Source:** app/services/notification_emails.py:574

### commission_adjusted

**Current title / subject:** {student_name} — commission adjustment voided / {student_name} — commission reduced by {discount_percent}%

**Current message:** {actor_name} voided the {discount_percent}% commission reduction on {student_name}'s application. The commission reverts to {currency} {base_amount}. / {actor_name} recorded a {discount_percent}% commission reduction on {student_name}'s application: {currency} {base_amount} -> {currency} {adjusted_amount}.

**Proposed Advisor title:** Commission reduction updated: {student_name}

**Proposed Advisor message:** Recorded: Unibexs reduced the commission from {currency} {base_amount} to {currency} {adjusted_amount} ({discount_percent}%). Reversed: Unibexs reversed the reduction; commission is {currency} {base_amount}.

**CTA:** View commission, only when available to this recipient.

**Review note:** Advisor. Render exactly one variant for the actual event. Preserve currency, numerical values and adjustment identity; do not imply payment or payout completion.

**Source:** app/services/notification_emails.py:613

## Appendix E. Sources and editable files

- Workflow mapping: backend-voice-audit/workflow-naming-map.json; stage-names.csv; status-names.csv; next-action-names.csv.
- Notification mapping: backend-voice-audit/notification-naming-map.json and notification-naming-map.csv.
- Backend source: scripts/prod-seed.json; scripts/seed_stages_next_actions.json; app/core/state_machines.py; app/services/seed_ingest.py; notification_service.py; notification_emails.py; relevant API serializers and models.
- Frontend reference: src/config/statusLabels.ts; workflow.generated.ts; scripts/sync-workflow.mjs.
- Current source comparison: docs/reports/source-verification.json.
- Editable document: docs/unibexs-backend-and-brand-voice.md. Print source: docs/reports/unibexs-backend-and-brand-voice.html.
