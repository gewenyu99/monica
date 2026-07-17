import './bootstrap';
import '../css/app.css';

import { createSSRApp, h } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { ZiggyVue } from 'ziggy-js';
import { i18nVue } from 'laravel-vue-i18n';
import posthog from 'posthog-js';
import { sentry } from './sentry';
import methods from './methods';

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Monica';

posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN, {
  api_host: import.meta.env.VITE_POSTHOG_HOST,
  defaults: '2026-01-30',
  tracing_headers: [window.location.hostname],
});

const identifyUser = (user) => {
  if (!user?.id) {
    posthog.reset();
    return;
  }

  if (posthog.get_distinct_id() !== user.id) {
    posthog.identify(user.id, {
      email: user.email,
      name: user.name,
    });
  }
};

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    identifyUser(props.initialPage.props.posthog_user);

    const app = createSSRApp({
      mounted() {
        this.$watch(
          () => this.$page.props.posthog_user,
          (user) => identifyUser(user),
        );

        this.$nextTick().then(() => {
          sentry.setContext(this);
        });
      },
      render: () => h(App, props),
    });

    app.config.errorHandler = (error) => {
      posthog.captureException(error);
    };

    return app
      .use(plugin)
      .use(ZiggyVue, window.Ziggy)
      .use(i18nVue, {
        resolve: (lang) => resolvePageComponent(`../../lang/${lang}.json`, import.meta.glob('../../lang/*.json')),
      })
      .use(sentry, props.initialPage.props.sentry)
      .mixin({ methods: { route: window.route, ...methods } })
      .mount(el);
  },
});
