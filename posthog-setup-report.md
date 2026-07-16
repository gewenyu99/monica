# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into Monica, the personal CRM application. PostHog is now initialised in the client-side entry point (`resources/js/app.js`) with the project token and host sourced from environment variables. User identification runs automatically on every Inertia page navigation via a `router.on('success')` handler, ensuring authenticated users are consistently identified across all route transitions. A global Vue error handler sends uncaught exceptions to PostHog. Ten events spanning registration, core CRM actions, journaling, and account cancellation are instrumented across 10 files.

| Event | Description | File |
|---|---|---|
| `user_registered` | User successfully completes registration and creates a new account | `resources/js/Pages/Auth/Register.vue` |
| `user_logged_in` | User successfully logs in to their account | `resources/js/Pages/Auth/Login.vue` |
| `vault_created` | User creates a new vault to organise contacts | `resources/js/Pages/Vault/Create.vue` |
| `contact_created` | User adds a new contact to a vault | `resources/js/Pages/Vault/Contact/Create.vue` |
| `contact_viewed` | User opens a contact profile (top of contact engagement funnel) | `resources/js/Pages/Vault/Contact/Show.vue` |
| `note_created` | User adds a note to a contact | `resources/js/Shared/Modules/Notes.vue` |
| `reminder_created` | User creates a reminder for a contact | `resources/js/Shared/Modules/Reminders.vue` |
| `journal_created` | User creates a new journal | `resources/js/Pages/Vault/Journal/Create.vue` |
| `journal_post_saved` | User edits and auto-saves a journal post | `resources/js/Pages/Vault/Journal/Post/Edit.vue` |
| `account_cancelled` | User cancels their account (churn event) | `resources/js/Pages/Settings/CancelAccount/Index.vue` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behaviour, based on the events we just instrumented:

- **Dashboard**: [Analytics basics (wizard)](https://us.posthog.com/project/228144/dashboard/1856122)
- **Insight**: [Registration & Login funnel (wizard)](https://us.posthog.com/project/228144/insights/1jqFo2Xt) — onboarding funnel from signup → vault → contact
- **Insight**: [Key actions over time (wizard)](https://us.posthog.com/project/228144/insights/62uMnUOe) — daily contact/note/reminder creation
- **Insight**: [Account cancellations (wizard)](https://us.posthog.com/project/228144/insights/c2FrWENz) — weekly churn signal
- **Insight**: [New users this month (wizard)](https://us.posthog.com/project/228144/insights/O7uyl7nE) — 30-day registration count
- **Insight**: [Journal & writing activity (wizard)](https://us.posthog.com/project/228144/insights/23FMptHx) — journal creation and daily active writers

## Verify before merging

- [ ] Run `yarn install` to install the `posthog-js` dependency (network access required; it was added to `package.json` but could not be installed in this environment).
- [ ] Run a full production build (`yarn build`) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` to `.env.example` and any monorepo/bootstrap scripts so collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify.
- [ ] Confirm the returning-visitor path also calls `identify` — the `router.on('success')` handler in `app.js` covers Inertia navigations, but verify that users who reload the page while already logged in are identified on load.

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-vue-3/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.
