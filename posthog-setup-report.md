# PostHog setup report

PostHog product analytics, authenticated-user identification, Vue error tracking, custom event capture, and a starter dashboard were added to the Vue/Inertia application.

## What was installed and initialized

- Added `posthog-js` to the project and synchronized dependencies with Yarn 4 (`posthog-js@1.402.3` in `yarn.lock`).
- Added the environment variables `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST`; the values are kept in environment configuration rather than source code. The names are documented in `.env.example`.
- Initialized the browser SDK in `resources/js/app.js` before the Vue/Inertia application mounts. The SDK is loaded only in the browser, using the Vite environment variables.
- Component-level SDK usage uses browser-only dynamic imports to preserve SSR compatibility.
- Default PostHog capture behavior remains enabled.

## Events captured

| Event | What it measures | File |
|---|---|---|
| `user_logged_in` | A user successfully signs in with email and password. | `resources/js/Pages/Auth/Login.vue` |
| `user_registered` | A user successfully creates an account. | `resources/js/Pages/Auth/Register.vue` |
| `contact_created` | A contact is successfully added to a vault. | `resources/js/Pages/Vault/Contact/Create.vue` |
| `vault_updated` | A vault's details are successfully updated. | `resources/js/Pages/Vault/Edit.vue` |
| `journal_created` | A journal is successfully created. | `resources/js/Pages/Vault/Journal/Create.vue` |
| `journal_updated` | A journal's details are successfully updated. | `resources/js/Pages/Vault/Journal/Edit.vue` |
| `group_updated` | A contact group is successfully updated. | `resources/js/Pages/Vault/Group/Edit.vue` |
| `file_deleted` | A vault file is successfully deleted. | `resources/js/Pages/Vault/Files/Index.vue` |
| `task_completion_toggled` | A task's completion state is successfully changed. | `resources/js/Pages/Vault/Dashboard/Task/Index.vue` |
| `account_cancelled` | An account cancellation completes successfully. | `resources/js/Pages/Settings/CancelAccount/Index.vue` |
| `goal_updated` | A goal is successfully renamed. | `resources/js/Pages/Vault/Contact/Goals/Show.vue` |
| `goal_deleted` | A goal is successfully deleted. | `resources/js/Pages/Vault/Contact/Goals/Show.vue` |

Custom event properties do not include personally identifiable information; task completion is represented as a boolean state.

## User identification

Identification was wired. Authenticated users are identified on authenticated page loads using their stable user ID, with optional email and name sent as person properties. This covers login, registration, social login, and refreshes through shared Inertia authentication props. `posthog.reset()` runs before logout in both application layout variants so subsequent activity is not linked to the previous account.

## Error tracking

Vue's global `errorHandler` was added in `resources/js/app.js`. Uncaught Vue errors are sent to PostHog with `captureException` before the application mounts.

## Dashboard

[Analytics basics (wizard) dashboard](https://us.posthog.com/project/228144/dashboard/1856715)

The dashboard contains four starter insights: daily registrations, registration-to-first-contact activation, core vault activity, and account cancellations. It currently has no results because the newly instrumented application has not produced events yet.

## Build conflict

Lint reports three pre-existing `vue/require-explicit-emits` warnings in `resources/js/Shared/Form/ComboBox.vue`; the warnings are unrelated to the PostHog changes. The production client and SSR builds pass, and `yarn run lint` completes with those warnings.

## Next steps

1. Set `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` in every deployment environment, not only local `.env` files.
2. Deploy and exercise login, registration, vault, journal, task, file, account, and goal flows to generate the planned events.
3. Review the dashboard after real traffic arrives and confirm the event properties and funnels match product expectations.
4. Decide whether to address the existing `ComboBox.vue` lint warnings separately.
5. Verify production error events and authenticated person profiles in PostHog.

## Before you merge

- [ ] Run a full production build and fix any lint or type errors introduced by the generated integration.
- [ ] Run the test suite; instrumented call sites may need updated mocks or fixtures.
- [ ] Confirm `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` are documented in `.env.example` and set in deployment environments.
- [ ] Confirm the returning-visitor path also calls `identify` so returning sessions do not fragment onto anonymous distinct IDs.
