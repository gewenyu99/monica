# PostHog setup report

PostHog product analytics, authenticated-user identification, global error tracking, event instrumentation, and a starter dashboard were added to the Vue/Inertia application.

## Installed and initialized

- Installed `posthog-js` at version range `^1.260.1` using Yarn 4; `yarn.lock` was updated.
- Initialized the browser SDK singleton in `resources/js/app.js` before identify and capture calls.
- Configuration reads `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` from the environment.
- Added the environment variable names to `.env.example` and configured the local `.env` through the project environment tooling.
- Existing Sentry and application initialization were retained.
- Autocapture and the SDK's default data capture behavior remain enabled.

## Events instrumented

| Event name | What it measures | File |
|---|---|---|
| `login_submitted` | A user submits the password login form. | `resources/js/Pages/Auth/Login.vue` |
| `registration_submitted` | A visitor submits the account registration form. | `resources/js/Pages/Auth/Register.vue` |
| `contact_created` | A user successfully creates a contact. | `resources/js/Pages/Vault/Contact/Create.vue` |
| `journal_created` | A user successfully creates a journal. | `resources/js/Pages/Vault/Journal/Create.vue` |
| `journal_post_updated` | A journal post autosave completes after edits. | `resources/js/Pages/Vault/Journal/Post/Edit.vue` |
| `journal_post_photo_uploaded` | A photo is successfully uploaded to a journal post. | `resources/js/Pages/Vault/Journal/Post/Edit.vue` |
| `journal_post_deleted` | A user confirms journal post deletion. | `resources/js/Pages/Vault/Journal/Post/Edit.vue` |
| `relationship_created` | A user successfully creates a relationship for a contact. | `resources/js/Pages/Vault/Contact/Relationships/Create.vue` |
| `contact_photo_uploaded` | A photo is successfully uploaded to a contact profile. | `resources/js/Pages/Vault/Contact/Photos/Index.vue` |
| `file_deleted` | A user successfully deletes a stored file. | `resources/js/Pages/Vault/Files/Index.vue` |
| `account_cancellation_submitted` | A user confirms submission of the account cancellation form. | `resources/js/Pages/Settings/CancelAccount/Index.vue` |

No personally identifiable information was added to capture event properties.

## User identification

Identification was wired. Authenticated users are identified with a stable user UUID on initial page loads and Inertia navigation, including returning sessions after refresh. Email and name are sent only as identify person properties. PostHog state is reset on the application's logout affordances.

## Error tracking

A global Vue `app.config.errorHandler` was added in `resources/js/app.js`. Caught errors are forwarded with `posthog.captureException(err)` after SDK initialization.

## Dashboard

The wizard-tagged “Analytics basics (wizard)” dashboard contains five insights covering registration-to-first-contact conversion, contact activation, journal engagement, deletion activity, and account cancellations:

[Open the Analytics basics dashboard](https://us.posthog.com/project/228144/dashboard/1858460)

The dashboard is ready to populate when instrumented application traffic begins; its current results are empty because no instrumented events have been recorded yet.

## Build conflict

Lint retains three pre-existing `vue/require-explicit-emits` warnings in `resources/js/Shared/Form/ComboBox.vue`. That file was not modified by this integration. There were no lint errors, PostHog-related validation failures, or integration-related build failures. `yarn build` completed successfully for both client and SSR bundles, and `yarn lint` completed successfully.

## Next steps

1. Set `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` in every deployment environment, not only the local `.env` file.
2. Deploy or run the application and exercise login, registration, contact, journal, relationship, photo, file, and account-cancellation flows.
3. Confirm the events and identified users appear in PostHog, then use the dashboard as traffic accumulates.
4. Run the project's test suite and update any mocks or fixtures affected by the new capture calls.
5. If production browser bundles are minified, configure source-map upload in CI so production error traces can be de-minified.
6. Optionally address the three pre-existing ComboBox lint warnings separately.

## Before you merge

- [ ] Run the full production build and fix any lint or type errors introduced by generated integration code.
- [ ] Run the test suite; instrumented call sites may need updated mocks or fixtures.
- [ ] Confirm `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` are documented in `.env.example` and set in deployment environments.
- [ ] Confirm the returning authenticated-visitor path calls `identify`, so refreshed sessions do not fragment onto anonymous distinct IDs.
- [ ] If production ships minified browser bundles, wire source-map upload into CI for de-minified PostHog error traces (see [PostHog source maps documentation](https://posthog.com/docs/error-tracking/upload-source-maps)).
