# PostHog setup report

PostHog analytics, user identification, error tracking, event instrumentation, and a starter dashboard were added to the Vue application.

## Installation and initialization

- Installed `posthog-js` at `^1.258.0` in `devDependencies`.
- Yarn 4 installed the dependency and updated `yarn.lock`.
- PostHog is initialized through a browser-only singleton in `resources/js/posthog.js`, invoked from the Inertia/Vue application entry point.
- The project token and host are configured through environment variables documented in `.env.example` and set for the local environment.
- A shared capture helper is used by the instrumented Vue call sites.

## Events captured

| Event | What it measures | File |
|---|---|---|
| `login_submitted` | A user submits the standard sign-in form. | `resources/js/Pages/Auth/Login.vue` |
| `account_registered` | A new account registration completes successfully. | `resources/js/Pages/Auth/Register.vue` |
| `contact_created` | A contact is successfully added to a vault. | `resources/js/Pages/Vault/Contact/Create.vue` |
| `journal_created` | A journal is successfully created. | `resources/js/Pages/Vault/Journal/Create.vue` |
| `journal_updated` | An existing journal is successfully updated. | `resources/js/Pages/Vault/Journal/Edit.vue` |
| `task_completion_toggled` | A task completion status is successfully changed. | `resources/js/Pages/Vault/Dashboard/Task/Index.vue` |
| `note_created` | A contact note is successfully created. | `resources/js/Shared/Modules/Notes.vue` |
| `note_updated` | A contact note is successfully updated. | `resources/js/Shared/Modules/Notes.vue` |
| `note_deleted` | A contact note is successfully deleted. | `resources/js/Shared/Modules/Notes.vue` |
| `important_date_saved` | A contact important date is successfully created or updated. | `resources/js/Pages/Vault/Contact/ImportantDates/Partials/CreateOrEditImportantDate.vue` |
| `group_updated` | A contact group is successfully updated. | `resources/js/Pages/Vault/Group/Edit.vue` |
| `profile_updated` | The authenticated user successfully updates profile information. | `resources/js/Pages/Profile/Partials/UpdateProfileInformationForm.vue` |
| `two_factor_enabled` | The authenticated user successfully enables two-factor authentication. | `resources/js/Pages/Profile/Partials/TwoFactorAuthenticationForm.vue` |
| `account_canceled` | The authenticated user successfully cancels the account. | `resources/js/Pages/Settings/CancelAccount/Index.vue` |

Events use snake_case names, are emitted at submission or successful-response boundaries, and carry non-PII metadata only.

## User identification

User identification was wired. The app identifies the authenticated Inertia user at initial boot and after successful Inertia responses, using `String(user.id)` as the stable distinct ID. Login, signup, and returning authenticated sessions are covered. PostHog is reset when an Inertia response has no authenticated user, covering logout. Email and name are sent as person properties rather than event properties.

## Error tracking

Global Vue error tracking was added in `resources/js/app.js`. Both the root Vue capture hook and the app-level `errorHandler` forward uncaught exceptions through the asynchronous PostHog initializer using `captureException`.

## Dashboard

[Open the PostHog Analytics basics dashboard](https://us.posthog.com/project/228144/dashboard/1856089). It contains five wizard-tagged insights covering registration-to-contact activation, registrations, vault content creation, task completion activity, and account health signals.

## Build conflicts and validation

`yarn install` completed successfully. `yarn build` completed successfully for both the production client and SSR bundles. The integration review found no unrelated edits. `yarn lint` produced no errors, but reports three pre-existing `vue/require-explicit-emits` warnings in the unrelated `resources/js/Shared/Form/ComboBox.vue` component; that file was not changed by this integration. The build also emitted an existing Vite chunk-size advisory. Live event-schema verification could not run because the documented `read-data-schema` MCP capability is unavailable in this project connection.

## Next steps

1. Set the documented PostHog environment variables in every deployment environment, not only locally.
2. Exercise sign-in, registration, vault content, task, profile, two-factor, and cancellation flows in a test environment and confirm events arrive in PostHog.
3. Review the dashboard after production traffic accumulates and refine insight filters or breakdowns as needed.
4. Decide whether the existing unrelated lint warnings should be addressed separately.
5. Confirm privacy and consent requirements for the deployment before releasing analytics broadly.

## Before you merge

- [ ] Run a full production build and fix any lint or type errors introduced by the generated integration.
- [ ] Run the test suite; instrumented call sites may need updated mocks or fixtures.
- [ ] Confirm the exact PostHog environment variable names are documented in `.env.example` and set in deployment environments, not just locally.
- [ ] Because the app ships minified browser bundles, wire source-map upload into CI so production stack traces de-minify: https://posthog.com/docs/error-tracking sourcemaps.
- [ ] Since auth identification is wired, verify the returning-visitor path calls `identify` so returning sessions do not fragment onto anonymous distinct IDs.
