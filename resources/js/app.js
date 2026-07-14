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

posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN || '', {
  api_host: import.meta.env.VITE_POSTHOG_HOST,
  defaults: '2026-05-30',
});

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    const authenticatedUser = props.initialPage.props.auth?.user;

    if (authenticatedUser?.id) {
      posthog.identify(String(authenticatedUser.id), {
        email: authenticatedUser.email,
        name: authenticatedUser.name,
      });
    }

    const app = createSSRApp({
      mounted() {
        this.$nextTick().then(() => {
          sentry.setContext(this);
        });
      },
      render: () => h(App, props),
    })
      .use(plugin)
      .use(ZiggyVue, window.Ziggy)
      .use(i18nVue, {
        resolve: (lang) => resolvePageComponent(`../../lang/${lang}.json`, import.meta.glob('../../lang/*.json')),
      })
      .use(sentry, props.initialPage.props.sentry)
      .mixin({ methods: { route: window.route, ...methods } });

    app.config.errorHandler = (error, instance, info) => {
      posthog.captureException(error, {
        $exception_list: [{
          type: error?.name || 'Error',
          value: error?.message || String(error),
        }],
        vue_info: info,
        vue_component: instance?.$options?.name || props.initialPage.component,
      });

      if (props.initialPage.props.sentry?.dsn) {
        throw error;
      }
    };

    return app.mount(el);
  },
});
