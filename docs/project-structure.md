# Project structure

Keep shared UI in `src/components/ub` and feature-specific UI, hooks, and services in `src/features`. Routes in `src/app` compose these modules. Use lowercase folder names, kebab-case for multiword folders, and preserve the existing PascalCase component and `use…` hook filenames.

## Shared UI

| Category | Subfolders |
| --- | --- |
| `ub/forms` | `text`, `password`, `selection`, `choices`, `uploads`, `layout`, `numeric`, `dates` |
| `ub/core` | `buttons`, `typography`, `layout`, `motion` |
| `ub/data` | `tables`, `cards`, `display`, `badges`, `media`, `formatting` |
| `ub/navigation` | `layout`, `menus`, `links`, `controls` |
| `ub/feedback` | `dialogs`, `states`, `notifications` |
| `ub/dashboard` | `charts`, `cards`, `lists`, `pipeline`, `shared` |

`ub/brand` and `ub/icons` retain their existing organization. Category-level `index.ts` files preserve their public exports. Import a specific component directly when its module is all that is needed:

```tsx
import Input from "components/ub/forms/text/Input";
import UploadField from "components/ub/forms/uploads/UploadField";
import FormPage from "components/ub/forms/layout/FormPage";
import SectionCard from "components/ub/data/cards/SectionCard";
```

Keep component tests beside the component. Tests covering several modules live in a category's `__tests__` folder. Small helpers belong with the component group they support, such as table selection helpers in `data/tables` and file-drop handling in `forms/uploads`.

## Showcase and landing pages

- `components/showcase/sections`: component and foundation demonstrations.
- `components/showcase/patterns`: complete screen and workflow examples.
- Showcase routing, gallery composition, and handoff modules remain at the showcase root.
- `components/landing/sections`: page sections, including the hero, services, and contact section.
- `components/landing/layout`: landing navigation, footer, and logo.
- `components/landing/ui`: the existing landing-specific visual primitives.

Update `components/ub/catalog.ts` and showcase example paths when moving or adding shared components.

## Feature hooks

Keep hooks with their owning feature and group crowded hook folders by domain:

- Universities: `institutions`, `branches`, `payment-methods`, `types`, `required-fields`.
- Partners: `registration`, `profile`, `management`.
- Programs: `catalog`, `batch`, `copy`, `scholarships`, `configuration`.

Feature hook `index.ts` files remain the public entry points. Smaller feature folders keep their existing structure until a distinct group is useful. Do not move feature-specific components into the shared UI library solely to reduce the number of files in a feature folder.

Role landing pages share `src/features/overview`, with role configuration in `model`, API resource plans in `services`, session-aware loading in `hooks`, and page composition in `components`. See [Role overviews](role-overviews.md) for data sources and access behavior.

## Canonical UI and request contracts

New feature code uses the canonical controls below. Compatibility adapters keep
existing `formData`, field-path, and callback APIs; update them by delegation
rather than copying labels, errors, focus rings or validation markup.

| Concern | Canonical implementation | Compatibility / callers |
| --- | --- | --- |
| Text fields | `ub/forms/text/Input` and `Textarea` | `InputField` and `TextareaField` delegate while preserving email normalization, reference casing, nested paths, disabled helper text and date bounds. |
| Single selection | `ub/forms/selection/Combobox` | `SelectField`, `SelectInput` and `SearchableDropdown` normalize legacy values. |
| Upload presentation | `ub/forms/uploads/FileUpload` | `UploadField` adapts a single file. Only pass `onCancel` for real request cancellation; failed rows use `onRetry`. |
| Application upload attempts | `features/applications/form/useApplicationUploads` | Owns aborts, retry, stale-response protection and restoration of the accepted file during replacement. |
| Application list URL state | `features/applications/hooks/useApplicationListState` | Owns search, stage, status, lifecycle, university, next actor, page and sort for all three role lists. |
| Application requests | `features/applications/hooks/useApplicationQueue` and `services/applicationQueue` | Existing role hooks retain typed public APIs and endpoint authorization scope. |
| Complete paginated collections | `lib/completeCollection` | Shared by queues and dashboards; the former dashboard export remains compatible. |
| Registration progress | `features/partners/registrationProgress` | Shared labels and resend rules for registration lists and reviewer home; completed records are registered, not pending. |

Application APIs currently offer pagination and selected server filters, but no
sort or next-actor query. Ordinary lists keep server pagination. Global sorting,
next-actor filtering and unsupported Admin filters first collect the authorized
matching set in 100-row batches, then transform and paginate. Do not send invented
parameters or filter only the fetched page. The collector rejects failures,
repeated pages, changing totals and more than 200 pages (20,000 application rows);
no partial totals are shown. Search and stage constraints should narrow large
sets; server-side sorting/actor filtering remains the preferred scale upgrade.

Keep compatibility table CSS until its consumers migrate. Current regression
coverage includes canonical field adapters, full-set queue transforms, URL
restoration, incomplete collections, upload retry/cancellation, and registration
progress. This is an incremental migration, not a claim that every legacy screen
has already been converted.

Reusable table components receive navigation context through props. `ApplicationsTable` accepts an optional `returnTo` URL from `useApplicationListState`; it does not read router search parameters itself. This keeps static design-system examples renderable while application list routes retain URL-backed navigation inside their existing Suspense boundaries.

### Finance workspace and application submission

The `finance` staff role uses `/finance/home` for financial summaries, charts and recent activity, and `/finance/commissions` for the searchable commission queue and payment actions, plus `/finance/applications/[id]` for commission-only details. The queue and insights receive a role base path so Finance links stay in its own workspace. Existing commission APIs enforce financial permissions; the UI preview uses the same mock sessions as the other role areas and does not provide production authentication. Finance invitations use the backend-supported `finance` role code. No real staff account is created by adding a preview role.

Applications have no draft workflow: the form does not autosave, offer resume, or persist unfinished entries. Submission always sends `is_draft: false`; leaving warns that entered information will be lost. Internal filter form variables called `draft` are temporary uncommitted filter selections, not saved applications.
