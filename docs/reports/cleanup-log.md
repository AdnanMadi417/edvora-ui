# Workspace cleanup record

23 November 2026. Cleanup was limited to superseded generated PDFs and deployment archives. No application or backend implementation files were removed.

## Removed

| Path | Reason | Bytes removed |
| --- | --- | --- |
| docs/unibexs-ux-audit-draft.pdf | Superseded PDF; editable historical Markdown retained. | 1961909 |
| docs/unibexs-ux-audit-v3.pdf | Superseded PDF; editable historical Markdown retained. | 649588 |
| audit-evidence/hosted-report-v2.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 5715078 |
| audit-evidence/hosted-report-v3.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 6446779 |
| audit-evidence/hosted-report-v4.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 7253977 |
| audit-evidence/hosted-report-v5.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 7643804 |
| audit-evidence/hosted-report.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 3876101 |
| backend-voice-audit/backend-voice-report.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 58831 |
| backend-voice-audit/workflow-naming-report-v2.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 33939 |
| backend-voice-audit/workflow-notifications-report-v3.tar.gz | Generated upload archive; source, manifest and hosted version retained. | 45299 |

Total removed: 32.1 MiB across 10 files.

## Preserved

- Both final PDFs: docs/unibexs-backend-and-brand-voice.pdf and docs/unibexs-ux-audit-v1.pdf.
- Editable Markdown, print HTML, JSON/CSV mappings, source evidence and verification scripts.
- Original v1 Markdown archived in docs/archive; draft and v3 Markdown retained as historical source.
- Audit screenshots and current Finance screenshots used by the updated report.
- Site source checkouts and .openai/hosting.json manifests, including project identities; these support future maintenance of the existing hosted reports.
- All existing application source and backend source.

The old generated v1 PDF was replaced in place by the updated edition; its original Markdown remains archived. No commit or push was made for this task.
