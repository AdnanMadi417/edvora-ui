"""Build editable Markdown and print HTML for the two review PDFs.
Inputs are checked-in audit evidence; no backend imports or service calls.
Run with python3 scripts/build-review-documents.py, then node scripts/render-review-pdfs.cjs.
"""
from pathlib import Path
import ast, html, json, re, shutil, subprocess

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
OUT = DOCS / 'reports'
OUT.mkdir(exist_ok=True)
ARCHIVE = DOCS / 'archive'
ARCHIVE.mkdir(exist_ok=True)
original = ARCHIVE / 'unibexs-ux-audit-v1-2026-11-10.md'
if not original.exists():
    shutil.copy2(DOCS / 'unibexs-ux-audit-v1.md', original)
BASE = original.read_text()
W = json.loads((ROOT / 'backend-voice-audit/workflow-naming-map.json').read_text())
N = json.loads((ROOT / 'backend-voice-audit/notification-naming-map.json').read_text())
F = json.loads((ROOT / 'audit-evidence/findings.json').read_text())
B = ROOT.parent / 'unibexs-org/unibexs-backend'
def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args], text=True).strip()
current_backend = git(B, 'rev-parse', 'HEAD')
current_ui = git(ROOT, 'rev-parse', 'HEAD')
relevant = ['scripts/prod-seed.json','scripts/seed_stages_next_actions.json','app/core/state_machines.py','app/services/seed_ingest.py','app/services/notification_service.py','app/services/notification_emails.py']
changed = git(B, 'diff', '--name-only', W['backend_commit'], current_backend, '--', *relevant)
assert not changed, 'Workflow/notification source changed; refresh evidence before building: ' + changed
source_check = {'review_date':'2026-11-23','ui_commit':current_ui,'backend_mapping_baseline':W['backend_commit'],'backend_rechecked_commit':current_backend,'rechecked_files':relevant,'changed_rechecked_files':[], 'method':'Read-only Git comparison; not backend runtime testing'}
(OUT / 'source-verification.json').write_text(json.dumps(source_check, indent=2))
DATE = '23 November 2026'
def table(headers, rows):
    def cell(x): return str(x).replace('|',' / ').replace('\n',' ')
    return '\n'+' | '.join(headers)+'\n'+' | '.join('---' for _ in headers)+'\n'+'\n'.join(' | '.join(cell(c) for c in row) for row in rows)+'\n\n'
def bullet(lines): return ''.join('- '+x+'\n' for x in lines)+'\n'
def short(s, maximum=65):
    sentences=re.split(r'(?<=[.!?])\s+',s)
    out=''
    for t in sentences:
        if out and len((out+' '+t).split())>maximum:break
        out=(out+' '+t).strip()
    return out

def human_expression(s):
    try:
        node=ast.parse(s, mode='eval').body
        if isinstance(node,ast.Constant) and isinstance(node.value,str):return node.value
        if isinstance(node,ast.JoinedStr):
            result=''
            for part in node.values:
                if isinstance(part,ast.Constant):result+=str(part.value)
                else:
                    val=part.value
                    if isinstance(val,ast.Subscript) and isinstance(val.slice,ast.Constant):name=str(val.slice.value)
                    else:name=ast.unparse(val).replace('.name','_name')
                    result+='{'+name+'}'
            return result
    except (SyntaxError,ValueError):pass
    if 'title_parts' in s:return 'Status: {raw_status_name}; Stage: {raw_stage_name}'
    if 'Changed from' in s:return 'Changed from {previous_status_or_stage}'
    if 'body_parts' in s:return 'New documents requested: {document_names}; Reason updated (when applicable)'
    if s=='snippet':return '{message_snippet}'
    if s=='None':return 'No body when prior state is unavailable.'
    return s

backend = f'''# Unibexs backend and brand voice

Review edition • {DATE}

**Purpose:** agree the human-readable stage names, status labels, next-action instructions and notification wording before implementation.

**Review status:** proposals only. Backend source, permissions, workflow transitions and financial records have not been changed.

**Coverage:** 5 stages • 52 statuses • 105 source next-action entries • 13 in-app notification types • 7 workflow email families.

## 1. Decision summary

Use one Unibexs voice for Advisors across the tracker, filters, instructions, notifications and emails. Keep technical identifiers and workflow behavior stable. The complete mappings are in the appendices; reviewers can focus first on the decisions and rollout plan in this main section.

The preferred delivery is a backend presentation map keyed by existing codes. Renaming stored `name` columns is possible only after the name-dependent lookups and live records have been checked. This is not a safe global find-and-replace.

'''+bullet([
'Advisors hear **Unibexs** for staff actions. They do not need internal staff job titles or a team label.',
'Use **Advisor**, **university**, **program**, **enrollment**, **eVAL** and **e-Visa** consistently, subject to product approval. Staff views retain accountable actor identities where appropriate.',
'Describe the actual state. Ready for payout does not mean a payout has begun; a recorded payout does not prove the Advisor received it.',
'Keep codes, UUIDs, actors, transition edges, role permissions, document requirements and ledger values unchanged.',
'No application Draft status, autosave promise or Save draft action is proposed.'
])+'''### Decisions required before implementation

'''+table(['Decision','Recommended outcome','Why it matters'],[
('Brand identity','Use Unibexs for staff in Advisor-facing copy.','Backend team naming and frontend rewrites currently differ.'),
('Glossary','Approve the current app’s university / program / enrollment spelling.','An older naming proposal uses a different glossary.'),
('Financial status','Ready for Advisor payout for COMMISSION_READY.','Avoid claiming a payout is already in progress or will happen shortly.'),
('Action ownership','Resolve enrollment, rejection and completion edge cases separately from copy.','Actor metadata alone is not a complete permission or task model.'),
('Seed baseline','Use prod-seed.json for the mapping and inspect each environment before rollout.','The secondary seed contains a different workflow.'),
('Notifications','Approve recipient-specific titles, bodies and valid CTA destinations.','One generic replacement can hide staff accountability or link to the wrong role area.')
])+f'''## 2. Evidence and confidence

The mapping baseline is backend `{W['backend_commit'][:8]}`. The six workflow/notification source files were rechecked against current backend `{current_backend[:8]}` on {DATE}; none of those files changed. Other backend finance work has changed since the baseline and is outside this naming review.

'''+table(['Source / check','Result','Limit'],[
('Primary workflow seed','5 stages, 52 statuses, 105 action entries.','Seed contents are not proof of live database contents.'),
('Action linkage','103 entries match primary seeded statuses; 2 do not.','Resolve unmatched live records before remapping or deleting anything.'),
('Secondary seed','48 statuses, 95 actions; 5 codes exist only there.','Do not replay the older-shaped seed over the current workflow.'),
('Notification producers','All 13 in-app types and 7 workflow email families mapped.','Brevo-hosted template HTML and received emails were not inspected.'),
('Static mapping checks','Counts, unique keys, actor preservation and text lengths pass.','Backend tests, migrations and live API journeys were not run.')
])+'''### What was not verified

Production database labels, live migration behavior, deployed response shapes, delivery/receipt of real emails, actual Finance permission denial and all historical notification payloads remain unverified. No real invitation, payment, document upload or database write was performed for this report.

## 3. Naming rules and important refinements

'''+table(['Use','Avoid','Reason'],[
('Waiting for university payment','Invoiced to the university without invoice evidence','A state label should not claim an action that the system did not verify.'),
('Ready for Advisor payout','Commission being paid / will be sent shortly','The university payment is recorded; the Advisor payout is not yet recorded.'),
('Commission receipt to confirm','Commission received and confirmed before confirmation','Keep payout recording distinct from receipt confirmation.'),
('Waiting for student arrival','Student travelling','A planned arrival date is not travel evidence.'),
('Unibexs handling EMGS submission','Submitted to EMGS without confirmation','The current instruction still describes submission work.'),
('Upload the requested documents','Partner must upload / internal stage numbers','Give the Advisor a clear task in the app’s vocabulary.')
])+'''### Keep lifecycle separate

'''+table(['Unchanged lifecycle code','Display label','Important boundary'],[
('active','Active','Not a stage or permission grant.'),('hold','On hold','Show the recorded reason where permitted.'),('cancel','Cancelled','Do not imply every role can reactivate it.'),('pending_intake','Waiting for intake','Not a saved application draft.')
])+'''## 4. Workflow decisions and migration risks

'''+table(['Priority / effort','Verified issue','Review decision'],[
('High / Medium','Two actions reference Upload visa stage documents, absent from the primary seed.','That name exists as VISA_PARTNER_UPLOAD in the secondary seed. Inspect live usage, then explicitly remap or retire the rows.'),
('High / Large','Stage upsert and action linking depend on human names. Some API commission checks also compare literal names.','Remove or adapt those dependencies before changing name columns. Preserve existing stage/status IDs.'),
('High / Medium','ENROLLMENT_ISSUE has actor 3 but Advisor instructions ask for proof.','Verify available document actions before approving the final instruction; do not change permissions through a copy task.'),
('High / Medium','Rejection and completion states still have seeded actors.','Reading a rejection reason is not a reopen permission. Complete must not show a false Action needed badge.'),
('High / Medium','Financial labels can overstate recorded events.','Keep university payment, Advisor payout and confirmed receipt as distinct milestones. Finance retains financial action permissions.'),
('Medium / Medium','Six explicit transient states and four stage-advance states do not rest as normal queue states.','Retain history labels; show actual resolved states in current screens. Keep distinct IDs even when labels match.'),
('Medium / Medium','Historic notifications retain stored copy; metadata masking does not rewrite titles/bodies.','Use an audience-aware presenter and a conservative versioned fallback; do not bulk-rewrite user-authored text.')
])+'''### Secondary-only states

The following codes are present only in the secondary seed. They are not automatically added to the 52-state proposal. Each requires a live-record and migration decision.

'''+table(['Stage','Secondary-only code','Current name'],[(x['stage_code'],x['code'],x['name']) for x in W['seed_comparison']['only_secondary']])+'''## 5. Notification and email policy

The same approved stage and status map should supply notification labels. Resolve the event-time status from stable codes; an old event must not be rewritten to claim the application is still in that state today. Action badges and task CTAs must check current permitted actions.

'''+bullet([
'**Advisor audience:** use Unibexs for staff actors. Preserve permitted own-agency identities. User-authored messages and notes remain unchanged.',
'**Staff audience:** retain the accountable actor or Advisor name. Do not hide responsibility behind the brand label.',
'**Truthful events:** an upload is not approval; verified email is not profile approval; a commission adjustment is not a payout.',
'**Valid destinations:** resolve Admin, Reviewer, Account manager and Finance links according to effective permissions. Existing signup emails use an Admin link for Reviewers as well; this needs correction.',
'**Delivery compatibility:** keep event keys, IDs, recipients, read/unread state, pagination, deduplication keys, retries and transaction boundaries unchanged.',
'**Payload availability:** the proposed placeholders describe a presentation contract. Resolve values through authorized context or omit unavailable details; do not add data access merely for richer copy.'
])+'''## 6. Implementation and release plan

'''+table(['Sequence','Work','Exit criterion'],[
('1. Approve','Review the stage/status map, both instruction sets, notification templates and glossary.','Unmatched rows and action-owner decisions have an explicit disposition.'),
('2. Preflight','Inspect a safe database for code/ID uniqueness, legacy names and dependent rows.','Existing UUIDs, references, counts and before-state labels are recorded.'),
('3. Prepare compatibility','Prefer code-keyed display labels; remove name-dependent control lookups before any stored rename.','Old clients and seed operations have a tested compatibility path.'),
('4. Apply deliberately','Use a new reviewed migration or approved data-change process where needed.','Only approved presentation fields change; no permissions, transitions or ledger changes.'),
('5. Synchronize','Update approved seeds, generator inputs, frontend aliases and notification renderers together.','Tracker, list, filter, detail, history and email agree on labels.'),
('6. Verify and release','Run backend tests, migration checks and controlled role/channel journeys.','Financial invariants, recipient scope, IDs and delivery deduplication remain intact.')
])+'''### Rollback

Restore prior labels by the same IDs and keep the old response shape where clients need it. Do not roll back financial records, permissions or transition decisions as a copy rollback. Do not replay all historic notification events or resend queued mail blindly.

## 7. Acceptance checklist

'''+bullet([
'5 stage rows and 52 status rows retain their codes, order and identity.',
'All 105 action entries are accounted for: 103 mapped and 2 explicitly held for investigation.',
'Advisor-facing proposed instructions contain no internal Account Manager, Admin or Partner role names.',
'Proposed status text fits 100 characters and next-action text fits 255 characters.',
'Automatic transitions render their actual resolved state; terminal states create no false task.',
'Finance operations still use the permitted Finance endpoints and preserve currency, amount and duplicate guards.',
'All 13 in-app types and 7 email families are tested for audience, missing values, historic events, valid links and money formatting.',
'Live behavior and database migration checks are completed before treating this proposal as release-ready.'
])+'''## Appendix A. All five stage names

'''+table(['Unchanged code','Current backend name','Proposed name'],[(x['code'],x['current'],x['proposed']) for x in W['stages']])
for stage in W['stages']:
    backend+=f"## Appendix B{stage['order']}. Status names — {stage['proposed']}\n\n"
    backend+='Frontend wording differences are summarized in Section 3. Codes, actors and control flags remain unchanged.\n\n'
    for x in [x for x in W['statuses'] if x['stage_code']==stage['code']]:
        backend+=f"### {x['code']}\n\n**Current:** {x['current']}\n\n**Proposed:** {x['proposed']}\n\n"
        if x['review'] or x['system_or_stage_advance']:backend+=f"**Review note:** {x['note']}\n\n"
for stage in W['stages']:
    backend+=f"## Appendix C{stage['order']}. Next-action text — {stage['proposed']}\n\n"
    backend+='All current source entries for this stage are included. Source actor 2 means Advisor; actor 3 means staff guidance, not a grant of financial permissions.\n\n'
    grouped={}
    for x in W['next_actions']:
        if x['stage_code']==stage['code']:grouped.setdefault(x['status_code'] or 'UNMATCHED: '+x['current_status_name'],[]).append(x)
    for code, actions in grouped.items():
        backend+=f'### {code}\n\n'
        backend+=table(['Audience','Current instruction','Proposed instruction'],[('Advisor' if x['actor_unchanged']==2 else 'Staff (actor 3)',x['current'],x['proposed']) for x in actions])
        if any(x['status_code'] is None for x in actions):backend+='**Hold for review:** no primary seeded status matches these two entries. Do not attach them to a guessed code.\n\n'
        elif code in ['ENROLLMENT_ISSUE','REJECTED_BY_UNIVERSITY','APPLICATION_COMPLETE']:backend+='**Review required:** confirm the actual available action before approving this wording. Do not infer permission from an actor integer.\n\n'
for channel in ['In-app','Email']:
    backend+=f'## Appendix D. {channel} notification mappings\n\n'
    backend+='Current examples are readable source templates with placeholders, not real user messages. Alternative variants are identified below. Proposed audience variants do not add recipients.\n\n'
    for x in [x for x in N['rows'] if x['channel']==channel]:
        title=' / '.join(human_expression(v) for v in x['current_title_expressions'])
        body=' / '.join(human_expression(v) for v in x['current_body_expressions'])
        backend+=f"### {x['event_key_unchanged']}\n\n**Current title / subject:** {title}\n\n**Current message:** {body}\n\n"
        for audience,key in [('Advisor','advisor'),('Staff','staff')]:
            t=x[f'proposed_{key}_title'];b=x[f'proposed_{key}_body']
            if t.startswith('Not currently'):continue
            backend+=f'**Proposed {audience} title:** {t}\n\n**Proposed {audience} message:** {b}\n\n'
        backend+=f"**CTA:** {x['proposed_cta']}, only when available to this recipient.\n\n**Review note:** {x['notes']}\n\n**Source:** {x['source']}:{x['source_line']}\n\n"
backend+='''## Appendix E. Sources and editable files

'''+bullet([
'Workflow mapping: backend-voice-audit/workflow-naming-map.json; stage-names.csv; status-names.csv; next-action-names.csv.',
'Notification mapping: backend-voice-audit/notification-naming-map.json and notification-naming-map.csv.',
'Backend source: scripts/prod-seed.json; scripts/seed_stages_next_actions.json; app/core/state_machines.py; app/services/seed_ingest.py; notification_service.py; notification_emails.py; relevant API serializers and models.',
'Frontend reference: src/config/statusLabels.ts; workflow.generated.ts; scripts/sync-workflow.mjs.',
'Current source comparison: docs/reports/source-verification.json.',
'Editable document: docs/unibexs-backend-and-brand-voice.md. Print source: docs/reports/unibexs-backend-and-brand-voice.html.'
])
(DOCS/'unibexs-backend-and-brand-voice.md').write_text(backend.rstrip()+'\n')

crosswalk={
'U1':('Improved; real-role verification remains','Current actor-based queues and filters are recorded. Notification counts and application counts are different measures; verify permitted actions with a safe backend.'),
'U2':('Historical fix; verify all remaining routes','The old v3 source records removal of the placeholder commission page. Current Finance has a real overview and a separate operational queue.'),
'U3':('Improved; backend proposal pending','Current frontend labels and the separate backend naming report reduce drift. Stored backend names and permission decisions are not migrated.'),
'U4':('Implemented in inspected homes','Work precedes analytics on operational role homes; Finance Home is an overview with a direct queue link.'),
'U5':('Implemented in inspected application lists','Mobile ownership, status readability and breakpoint behavior were improved. Uninspected table families remain outside that claim.'),
'U6':('Partial / broader validation needed','Commission components and Finance summaries exist. Verify Advisor expectations and live commission calculations before closing the original visibility concern.'),
'U7':('Partial / product review remains','Role navigation is clearer and Finance pages have distinct purposes. A full information-architecture task study has not been repeated.'),
'U8':('Improved; production permissions unverified','Finance is a dedicated role area; invitation guidance explains supported staff roles. Preview sessions are not production authorization.'),
'U9':('Implemented for the Finance duplication reported','Home now shows summaries/charts/activity; Commission queue shows the searchable table and payment actions.'),
'U10':('Policy revised; no drafts by design','Required-field guidance, leave warning and upload recovery are present. Remove the old Save draft recommendation; unfinished applications are not saved.'),
'U11':('Not re-inspected','Public Advisor registration value proposition still needs a targeted content and conversion review.'),
'U12':('Partial / backend work pending','Notification copy is mapped in the separate report. Full notification scanning and live channel verification are not certified by that proposal.'),
'U13':('Partial / migration ongoing','Text and textarea adapters share canonical controls. Remaining long admin/data-entry forms still need targeted inspection.'),
'U14':('Historical removal; recheck current invitation journey','The old v3 source marks the unused invite pages removed. Real invitation email/verification completion remains untested in the current pass.'),
'U15':('Not fully re-inspected','Tracker, reference-page length and onboarding need targeted verification; do not carry the old all-page measurements forward.'),
'I1':('Migration ongoing','Canonical adapters and shared hooks reduce duplication; remaining legacy fields/tables have not all been migrated.'),
'I2':('Partial','Application same-tab navigation preserves the return view. Other detail/edit families still need comparison.'),
'I3':('Improved; glossary sign-off remains','Frontend naming and backend proposals use a consistent glossary. Proper names and user-authored content must not be rewritten globally.'),
'I4':('Not fully re-inspected','Targeted dark screenshots exist; there is no fresh whole-portal dark-mode certification.'),
'A1':('Historical improvement; no new full sweep','The old v3 source records title/heading fixes. Verify current routes and new Finance pages with a fresh semantic sweep before closure.'),
'A2':('Historical improvement; recheck themes','The old v3 source records contrast fixes. No new full WCAG contrast audit was performed for this PDF.'),
'A3':('Historical improvement; keep keyboard testing','The old v3 source records accessible-name fixes. Current drawer and chart tab focus were tested; all forms still need a fresh sweep.'),
'A4':('Partial / real-device checks remain','Responsive actions and shared controls improved. Touch targets, software keyboards and screen readers require a release pass.')
}
legacy=re.findall(r'\n((?:U|I|A)\d+)(Critical|High|Medium|Low)\n\n### ([^\n]+)',BASE)
assert len(legacy)==23
ux=f'''# Unibexs UX Audit

Updated review edition • {DATE}

**Deliverable:** updated `unibexs-ux-audit-v1.pdf`. This edition supersedes the old PDF for current review while retaining the original Markdown snapshot in docs/archive.

**Source state:** frontend `{current_ui[:8]}`. Backend behavior and production permissions are not certified by this UI review.

## 1. Executive summary

The interface has a coherent brand system and useful role-specific entry points. Recent work improves application queue accuracy, navigation, upload recovery, mobile focus handling and role clarity. Finance Home and Commission queue now serve different purposes.

The current evidence register contains **23 findings: 22 implemented in the workspace and one shared-component migration still ongoing**. “Implemented” means code changes and recorded checks exist; it does not mean verified in production or that every original v1 issue is closed.

The original 10 November audit also contained 23 findings, with different IDs and categories. This edition keeps that baseline visible in a separate crosswalk. It does not merge the two sets or repeat old whole-portal pass claims as current measurements.

### Review decision

Proceed with a controlled staging verification pass. Do not use this PDF as release certification. The highest remaining work is real-role/financial verification, queue scaling, assistive-technology checks and inspection of previously unvisited routes.

### What should be preserved

'''+bullet([
'The Unibexs brand tokens, clear card hierarchy and consistent shared controls.',
'Role-specific entry points and operational work before analytics where people have daily tasks.',
'Accurate filtered totals, restorable list URLs and same-tab return navigation.',
'Inline upload failures with retained files, Retry and real cancellation where wired.',
'Visible keyboard focus, mobile drawer containment and reduced-motion support.',
'The separate Finance overview and operational queue; one page should not duplicate the other.'
])+'''## 2. Evidence and limits

'''+table(['Evidence source','What it supports','What it does not prove'],[
('Original v1 and v3 Markdown','Historical findings and reported changes on 10 November.','Fresh checks of 123 pages, WCAG compliance or current route coverage.'),
('audit-evidence/findings.json','23 follow-up findings with changes, priority, effort and verification notes.','That all original v1 findings are resolved.'),
('Recorded browser checks','Inspected role queues, filter restoration, mobile drawer, uploads, chart tabs and Finance navigation.','Real authentication, delivery, storage-provider behavior or live financial mutations.'),
('Recorded automated checks','Full suite of 781 tests passed before the final navigation guard test; later focused chart and Finance suites passed.','A full release regression rerun for this PDF or proof of production correctness.'),
('23 November Finance capture','Home has overview content; Commission queue has table/actions; no duplicate insights.','Financial accuracy or permissions against real data.')
])+'''### Scope not re-inspected

University/language-center management and edit flows; logistics management; bank/settings editors; notification detail flows; staff detail/edit; full registration and verification completion; Reviewer verification detail; feature-gated public profiles; every Account manager application detail state; onboarding; and backend denial/expiry paths still need a targeted pass.

The PDF includes recorded fixture screenshots. They show interface behavior, not real people or financial outcomes. No real invitation, application, payment or dispute update was submitted for this document.

## 3. Current product decisions

'''+bullet([
'**No drafts:** remove the old Save draft recommendation. The application form has no autosave, saved draft or resume action. Leaving warns that entered information will be lost; submission sends is_draft=false.',
'**Admin applications:** Admin Home has no Applications requiring action queue or KPI. Account managers retain that operational queue.',
'**Finance separation:** Home contains summaries, charts and recent activity. Commission queue contains search, filters, table and payment actions.',
'**Pending review:** the Advisor distribution tab is a chart comparing pending and verified profiles, not a person list.',
'**Brand voice:** human wording may change; role codes, status codes, identity and permissions must not change just to make copy consistent.'
])+'''## 4. Current finding register

UI-01–UI-23 are the current follow-up evidence IDs. The original v1 IDs appear in Appendix A.

'''+table(['ID','Finding','Priority','Effort','Current state'],[(f'UI-{x["id"]}',x['title'],x['priority'],x['effort'],'Implemented in workspace' if x['status']=='Implemented in workspace' else 'Migration ongoing') for x in F])+'''## 5. Role-specific behavior to preserve and verify

'''+table(['Role','Current intended flow','Required release check'],[
('Advisor','Find the next permitted task, restore the queue view, upload documents and submit without drafts.','Agency subtype restrictions, retained upload/retry behavior, accurate action ownership and real storage failure handling.'),
('Account manager','Work assigned/shared applications and follow up with Advisors.','Scope does not expand; queue totals and permitted actions agree with the backend.'),
('Admin','Review Advisors, oversee applications and manage staff/finance access.','No false application-action queue; oversight links do not imply operational ownership.'),
('Reviewer','Review Advisor profiles and registration progress.','Email verification is not profile approval; completed registrations are not presented as pending work.'),
('Finance','Use Home for financial overview, then Commission queue for pay-ins, payouts and disputes.','Finance permissions, money/currency accuracy, duplicate guards, receipts, replacements and disputes on a safe backend.'),
('Data entry','Maintain catalogue and required information.','Incomplete/hidden records are explained accurately; long forms and shared component use are inspected.')
])+'''## 6. Detailed current findings

The problem and impact describe the original observation in the current register. The resolution and verification describe the recorded workspace change. Remaining limitations are explicit.

'''
for x in F:
    ux+=f"### UI-{x['id']}. {x['title']}\n\n**Page / component:** {x['area']}\n\n**Priority:** {x['priority']} • **Effort:** {x['effort']} • **State:** {x['status']}\n\n**Original issue:** {short(x['problem'],55)}\n\n**User impact:** {short(x['impact'],35)}\n\n**Improvement:** {short(x['resolution'],65)}\n\n**Recorded verification:** {short(x['verification'],55)}\n\n"
    if x['id']=='03':ux+='**Remaining limit:** complete-set sorting/actor filtering loads up to 20,000 matching rows; prefer backend sorting/filtering and stable pagination at scale.\n\n'
    if x['id']=='15':ux+='**Latest change:** Finance is now a supported invitation role and has its own workspace. No real staff account was created by adding the preview role.\n\n'
    if x['id']=='19':ux+='**Latest change:** Finance Home and Commission queue were split after duplication was identified; overview charts no longer repeat on the Finance queue route.\n\n'
    ux+=f"**Source:** {x['source']}\n\n"
ux+='''## 7. Selected visual evidence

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

'''+table(['Priority','Next work','Acceptance / effort'],[
('High','Verify real role and financial workflows on a safe backend.','Advisor/manager scope, Finance mutations, receipt uploads and permission denial agree with backend rules. Large.'),
('High','Exercise application submission and storage failures.','No draft controls; required fields, leave warning, retry, cancellation and uncertain outcomes are clear. Medium.'),
('Medium','Move large queue sort/actor filters to supported backend queries.','Records beyond page one sort correctly without loading the full result set; accurate counts beyond 20,000 rows. Large / backend coordination.'),
('Medium','Complete accessibility and device checks.','Keyboard-only, screen reader, Safari, software keyboard, tablet, dark mode and RTL are checked on current routes. Large across the portal.'),
('Low','Continue incremental component migration.','Touched legacy field/table consumers use canonical APIs; compatibility layers remain until all consumers migrate. Medium.'),
('Low','Inspect remaining screens for terminology and empty/error states.','Each new finding has a reproduction, impact, bounded fix and verification evidence. Small per screen.')
])+'''### Recommended review session

Use one representative from each operational role and an agency member. Ask them to locate the next task, restore a filtered queue, recover an upload, interpret a notification, and complete a permitted financial or review action with safe synthetic records. Measure task success, time to find work, mistaken clicks and recovery success before and after changes.

## Appendix A. Original v1 findings — current disposition

These are the original 10 November IDs, not the UI-01–UI-23 register. Historical findings are retained for traceability. A v3 source claim is labeled historical rather than presented as a fresh test result.

'''+table(['Original ID / finding','Current disposition','Evidence or next step'],[(id+' — '+title,*crosswalk[id]) for id,priority,title in legacy])+'''## Appendix B. Release checks and retained sources

'''+bullet([
'Inspect the previously unvisited pages and permission-denied/expired-session states.',
'Verify all-current headings, accessible names, contrast and touch targets; do not repeat the old all-pages axe result as a current claim.',
'Confirm search, filtering, totals and sorting against a safe real backend and a larger dataset.',
'Check upload failure/retry/cancellation with the actual storage provider, not only injected local responses.',
'Verify Finance overview and queue are distinct, money values keep their original currency, and financial actions are scoped correctly.',
'Run the agreed release checks and record commit, environment, role, browser and fixture details.'
])+'''### Editable sources

'''+bullet([
'Current document: docs/unibexs-ux-audit-v1.md. Print source: docs/reports/unibexs-ux-audit-v1.html.',
'Original v1 source: docs/archive/unibexs-ux-audit-v1-2026-11-10.md. Older draft/v3 Markdown remains historical source.',
'Current follow-up register: audit-evidence/findings.json. Browser evidence and verification scripts remain in audit-evidence.',
'Separate backend proposal: docs/unibexs-backend-and-brand-voice.md and backend-voice-audit mapping data.',
'Build instructions and cleanup record: docs/reports/README.md and cleanup-log.md.'
])
(DOCS/'unibexs-ux-audit-v1.md').write_text(ux.rstrip()+'\n')

# Small Markdown renderer for this controlled source format; no external packages/network.
def inline(s):
    s=html.escape(s)
    s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
    s=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
    s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'<a href="\2">\1</a>',s)
    return s

def render(md,title,slug):
    lines=md.splitlines();out=[];i=0;toc=[];in_list=False
    def close_list():
        nonlocal in_list
        if in_list:out.append('</ul>');in_list=False
    while i<len(lines):
        line=lines[i]
        if not line.strip():close_list();i+=1;continue
        m=re.match(r'^(#{1,3}) (.*)',line)
        if m:
            close_list();level=len(m[1]);text=m[2];anchor='section-'+str(len(toc)+1) if level==2 else ''
            if level==2:toc.append((anchor,text))
            out.append(f'<h{level}'+(f' id="{anchor}"' if anchor else '')+'>'+inline(text)+f'</h{level}>');i+=1;continue
        m=re.match(r'!\[([^\]]*)\]\(([^)]+)\)',line)
        if m:
            close_list();src=(DOCS/m[2]).resolve();assert src.is_file(),src
            out.append(f'<figure><img src="{src.as_uri()}" alt="{html.escape(m[1])}"><figcaption>{inline(m[1])} Fixture screenshot; source retained.</figcaption></figure>');i+=1;continue
        if i+1<len(lines) and re.match(r'^\s*---\s*\|',lines[i+1]):
            close_list();heads=line.split('|');i+=2;rows=[]
            while i<len(lines) and lines[i].strip() and '|' in lines[i]:rows.append(lines[i].split('|'));i+=1
            out.append('<table'+(' class="action-map"' if heads[0].strip()=='Audience' else '')+'><thead><tr>'+''.join('<th>'+inline(x.strip())+'</th>' for x in heads)+'</tr></thead><tbody>')
            for row in rows:out.append('<tr>'+''.join('<td>'+inline(x.strip())+'</td>' for x in row)+'</tr>')
            out.append('</tbody></table>');continue
        if line.startswith('- '):
            if not in_list:out.append('<ul>');in_list=True
            out.append('<li>'+inline(line[2:])+'</li>');i+=1;continue
        close_list();parts=[line];i+=1
        while i<len(lines) and lines[i].strip() and not re.match(r'^(#|- |!\[)',lines[i]):parts.append(lines[i]);i+=1
        out.append('<p>'+inline(' '.join(parts))+'</p>')
    close_list()
    contents='<nav class="contents"><h2>Contents</h2><ul>'+''.join(f'<li><a href="#{a}">{inline(t)}</a></li>' for a,t in toc)+'</ul></nav>'
    body='\n'.join(out)
    # Keep each finding or mapping entry together rather than stranding its note.
    body=re.sub(r'(<h3>.*?)(?=<h[23][ >]|\Z)',lambda m:'<div class="entry">'+m.group(1)+'</div>',body,flags=re.S)
    # Insert contents immediately before the first chapter, after the short cover.
    body=body.replace('<h2 id="section-1">',contents+'<h2 id="section-1">',1)
    css='''@page{size:A4;margin:18mm 17mm 18mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#182940;font-size:11pt;line-height:1.46;margin:0}h1{font-size:31pt;line-height:1.12;color:#102649;border-top:5pt solid #0750df;padding-top:20pt;margin:12pt 0 22pt}h2{font-size:20pt;line-height:1.2;color:#073f9e;break-before:page;margin:0 0 16pt}h3{font-size:13pt;line-height:1.3;color:#153c76;margin:20pt 0 9pt;break-after:avoid}p{margin:0 0 11pt;orphans:3;widows:3}a{color:#0643a4;text-decoration:none}code{font:9pt/1.4 'Courier New',monospace;overflow-wrap:anywhere;color:#214b76}strong{font-weight:700}ul{padding-left:17pt;margin:0 0 13pt}li{margin:0 0 6pt;orphans:2;widows:2}table{width:100%;border-collapse:collapse;font-size:10pt;line-height:1.4;margin:9pt 0 15pt;table-layout:fixed}th{background:#eaf0fb;color:#153764;font-weight:700;text-align:left}th,td{padding:8pt 7pt;vertical-align:top;border-bottom:.6pt solid #d0dbea;overflow-wrap:anywhere}thead{display:table-header-group}tr{break-inside:avoid}figure{margin:15pt 0 18pt;break-inside:avoid}img{display:block;max-width:100%;max-height:180mm;margin:auto;object-fit:contain}figcaption{font-size:9pt;line-height:1.4;color:#51617b;margin:9pt 0}.contents{break-before:page}.contents h2{break-before:auto}.contents ul{list-style:none;padding-left:0}.contents li{margin-bottom:5pt;font-size:10.5pt}.entry{break-inside:avoid;font-size:10.5pt;line-height:1.4;padding-top:1pt}.entry p{margin-bottom:7pt}.entry h3{margin-top:16pt}h3{overflow-wrap:anywhere}table.action-map th:first-child{width:17%}table.action-map th:nth-child(2),table.action-map th:nth-child(3){width:41.5%}'''
    return '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+html.escape(title)+'</title><style>'+css+'</style><body>'+body+'</body></html>'
for name,title in [('unibexs-backend-and-brand-voice','Unibexs backend and brand voice'),('unibexs-ux-audit-v1','Unibexs UX Audit — updated review')]:
    (OUT/(name+'.html')).write_text(render((DOCS/(name+'.md')).read_text(),title,name))
print('Built two editable Markdown sources, print HTML files and source-verification metadata.')
