# PostHog setup report

PostHog product analytics, authenticated-user identification, browser error tracking, and a starter dashboard were added to the Vue 3 application.

## What was installed and initialized

- Installed `posthog-js` at `^1.258.0` and resolved it into the Yarn lockfile.
- Added `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` to the environment configuration, with the variable names documented in `.env.example`.
- Initialized PostHog once in the browser-only Inertia/Vue application entry before the app mounts, using the configured environment variables. Default capture behavior remains enabled.
- Added global Vue error handling that forwards uncaught application errors through `posthog.captureException`.

## Events instrumented

| Event | What it measures | File |
|---|---|---|
| `user_logged_in` | Successful account sign-in. | `resources/js/Pages/Auth/Login.vue` |
| `user_registered` | Successful new account registration. | `resources/js/Pages/Auth/Register.vue` |
| `contact_created` | New contact successfully added to a vault. | `resources/js/Pages/Vault/Contact/Create.vue` |
| `journal_created` | New journal successfully created. | `resources/js/Pages/Vault/Journal/Create.vue` |
| `journal_post_photo_uploaded` | Photo successfully added to a journal post. | `resources/js/Pages/Vault/Journal/Post/Edit.vue` |
| `journal_post_deleted` | Journal post deletion successfully completed. | `resources/js/Pages/Vault/Journal/Post/Edit.vue` |
| `task_completion_toggled` | A task completion state was successfully updated. | `resources/js/Pages/Vault/Dashboard/Task/Index.vue` |
| `file_deleted` | A vault file was successfully deleted. | `resources/js/Pages/Vault/Files/Index.vue` |
| `vault_search_completed` | A vault search returned results. | `resources/js/Pages/Vault/Search/Index.vue` |
| `profile_updated` | Account profile information was successfully updated. | `resources/js/Pages/Profile/Partials/UpdateProfileInformationForm.vue` |
| `account_cancelled` | Account cancellation successfully completed. | `resources/js/Pages/Settings/CancelAccount/Index.vue` |

Capture properties were kept free of personally identifiable information; the task event records only the completion boolean.

## User identification

Identification was wired. The client identifies authenticated users from shared Inertia page props using the stable user ID, with email and name attached as person properties. Identity is synchronized after successful Inertia responses, including returning authenticated sessions, and PostHog is reset after logout responses.

## Error tracking

Vue's global `app.config.errorHandler` forwards uncaught application errors to PostHog with `posthog.captureException`.

## Dashboard

[Open the Analytics basics (wizard) dashboard](https://us.posthog.com/project/228144/dashboard/1858287)

The dashboard contains five wizard-tagged insights covering registration-to-contact activation, authentication activity, vault creation activity, task completion updates, and account cancellations, using a 30-day date range.

## Build conflicts and verification

Yarn 4 dependency installation completed successfully. The production build completed successfully, and lint completed without errors. The only reported issues were three pre-existing `vue/require-explicit-emits` warnings in `resources/js/Shared/Form/ComboBox.vue`, outside the integration changes. Vite also emitted a non-blocking large-chunk advisory. No integration-specific build conflict remains.

## Next steps

1. Set `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` in every deployment environment, not only local development.
2. Exercise sign-in, registration, vault creation, task updates, search, profile updates, and account cancellation in a deployed environment, then confirm the events and identified users appear in PostHog.
3. Review the starter dashboard and add product-specific breakdowns or alerts as useful.
4. Confirm production error reports include the expected application context.

## Before you merge

- [ ] Run a full production build and fix any lint or type errors the generated code introduced.
- [ ] Run the test suite; instrumented call sites may need updated mocks or fixtures.
- [ ] Confirm the exact environment variable names are documented in `.env.example` and configured in deployment environments, not just locally.
- [ ] Confirm the returning-visitor path calls `identify` so authenticated sessions do not fragment across anonymous distinct IDs.
