# Current review deliverables

Prepared 23 November 2026.

| Final PDF | Editable source | Purpose |
| --- | --- | --- |
| [Backend and brand voice](../unibexs-backend-and-brand-voice.pdf) | [Markdown](../unibexs-backend-and-brand-voice.md) | Stage/status/next-action and notification wording, review decisions, complete mappings and migration safeguards. |
| [Updated UX audit v1](../unibexs-ux-audit-v1.pdf) | [Markdown](../unibexs-ux-audit-v1.md) | Current evidence register, original v1 crosswalk, role changes, screenshots and release checks. |

The PDFs have A4 pages, selectable text, bookmarks, tagged structure, clickable contents and page numbers. Complete backend mappings are appendices, so reviewers can read the decision guide first.

## Rebuild

From the repository root, using existing dependencies:

```sh
python3 scripts/build-review-documents.py
node scripts/render-review-pdfs.cjs
python3 scripts/verify-review-pdfs.py
```

The build checks that the inspected backend workflow and notification files have not changed from the mapping baseline. If that check fails, refresh and review the source mappings before regenerating; do not bypass the check. It does not import the backend, contact its services or run migrations.

Canonical input data is retained in `backend-voice-audit/workflow-naming-map.json`, `notification-naming-map.json`, their CSV counterparts, and `audit-evidence/findings.json`. Print HTML is retained here. The current Finance screenshots are retained in `audit-evidence/finance-overview-current.png` and `finance-queue-current.png`.

The original v1 Markdown is preserved in `docs/archive/unibexs-ux-audit-v1-2026-11-10.md`. Older draft/v3 Markdown remains historical source; their superseded generated PDFs were removed. Source hosting checkouts and project manifests remain intact so the existing hosted reports can still be maintained.

See `cleanup-log.md`, `source-verification.json` and `pdf-verification.json` for cleanup and verification details. The reports are not production release or accessibility certifications. No backend implementation was changed.

## Hosted PDF downloads

- [Backend and brand voice PDF](https://unibexs-backend-voice-audit-nov-2026.famoustarragon2.chatgpt.site/unibexs-backend-and-brand-voice.pdf)
- [Updated UX audit PDF](https://unibexs-ui-ux-audit-nov-2026.famoustarragon2.chatgpt.site/unibexs-ux-audit-v1.pdf)

Both links retain the existing reports’ owner-private audience.
