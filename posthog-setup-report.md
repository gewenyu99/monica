# PostHog setup report

PostHog product analytics, centralized user identification, Vue error tracking, custom event capture, and a starter dashboard were added to the application.

## What was installed and initialized

- Added `posthog-js` (`^1.261.0`) to `devDependencies` and synchronized dependencies with Yarn 4.
- Configured `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` in the local environment; both variable names are documented in `.env.example`.
- Initialized the browser SDK centrally in `resources/js/app.js` using Vite environment variables before the Vue/Inertia application setup.
- Kept PostHog's default data capture behavior enabled.

## Events captured

| Event | What it measures | File |
|---|---|---|
| `authentication_login_completed` | A user successfully signs in with the password form. | `resources/js/Pages/Auth/Login.vue` |
| `account_registered` | A new account registration completes successfully. | `resources/js/Pages/Auth/Register.vue` |
| `vault_created` | A vault is successfully created. | `resources/js/Pages/Vault/Create.vue` |
| `vault_updated` | A vault update completes successfully. | `resources/js/Pages/Vault/Edit.vue` |
| `journal_created` | A journal is successfully created. | `resources/js/Pages/Vault/Journal/Create.vue` |
| `journal_updated` | A journal update completes successfully. | `resources/js/Pages/Vault/Journal/Edit.vue` |
| `group_updated` | A contact group update completes successfully. | `resources/js/Pages/Vault/Group/Edit.vue` |
| `task_completion_toggled` | A task completion state is successfully changed. | `resources/js/Pages/Vault/Dashboard/Task/Index.vue` |
| `mood_recorded` | A mood record is successfully saved without recording mood details. | `resources/js/Pages/Vault/Dashboard/Partials/MoodTrackingEvents.vue` |
| `life_metric_created` | A life metric is successfully created without recording its user-entered label. | `resources/js/Pages/Vault/Dashboard/Partials/LifeMetrics.vue` |
| `life_metric_incremented` | A life metric counter is successfully incremented without recording its user-entered label. | `resources/js/Pages/Vault/Dashboard/Partials/LifeMetrics.vue` |

Event properties were kept free of user-entered content and personally identifiable information.

## User identification

Identification was wired. The client entrypoint synchronizes authenticated Inertia users using their stable database ID, with name and email sent as person properties. This runs on the initial page load and after successful navigation so returning sessions retain their identity. When authentication disappears, `posthog.reset()` clears the previous identity. The authenticated layout payload was extended to provide the email needed for person-property synchronization.

## Error tracking

Vue's global `errorHandler` was added in `resources/js/app.js` and forwards uncaught errors to PostHog with `posthog.captureException(err)`.

## Dashboard

[Open the Analytics basics dashboard](https://us.posthog.com/project/228144/dashboard/1856594)

The wizard-tagged dashboard contains five insights covering registration-to-vault activation, registrations, successful logins, journal activity, and wellbeing tracking activity.

## Validation and build conflict

The integration was installed and validated with Yarn 4. `yarn build` completed successfully for both browser and SSR bundles. `yarn lint` completed with no errors, but reports three pre-existing explicit-emits warnings in `resources/js/Shared/Form/ComboBox.vue`; that file was not changed by this integration.

**Build conflict in full:** `yarn lint` reports three pre-existing explicit-emits warnings in `resources/js/Shared/Form/ComboBox.vue`; the PostHog integration has no lint errors.

## Next steps

- Set `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` in every deployment environment, not only local development.
- Exercise registration, login, vault, journal, group, task, mood, and life-metric flows in a deployed environment and confirm the events arrive in PostHog.
- Confirm authenticated users are identified consistently after refresh and that logout or session expiration starts a new anonymous identity.
- Review the dashboard after real traffic arrives and adjust insight filters or add product-specific metrics as needed.
- Decide whether production source-map upload should be added to CI for de-minified browser error stack traces.

## Before you merge

- [ ] Run a full production build and fix any lint or type errors introduced by the generated integration.
- [ ] Run the test suite; instrumented call sites may need updated mocks or fixtures.
- [ ] Confirm `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` are documented in `.env.example` and set in deployment environments, not just locally.
- [ ] Wire source-map upload into CI so production browser stack traces de-minify: https://posthog.com/docs/error-tracking/upload-source-maps
- [ ] Verify the returning-visitor path calls `identify` so returning sessions do not fragment onto anonymous distinct IDs.
