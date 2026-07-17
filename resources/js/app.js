import './bootstrap';
import '../css/app.css';

import { createSSRApp, h } from 'vue';
import { createInertiaApp, router } from '@inertiajs/vue3';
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
});

const identifyUser = (user) => {
  if (!user?.id) {
    return;
  }

  posthog.identify(String(user.id), {
    email: user.email,
    name: user.name,
  });
};

router.on('success', (event) => {
  if (event.detail.visit.method === 'post' && event.detail.visit.url.endsWith('/logout')) {
    posthog.reset();
  }
});

router.on('navigate', (event) => {
  identifyUser(event.detail.page.props.auth?.user);
});

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    identifyUser(props.initialPage.props.auth?.user);

    const app = createSSRApp({
      mounted() {
        this.$nextTick().then(() => {
          sentry.setContext(this);
        });
      },
      render: () => h(App, props),
    });

    app
      .use(plugin)
      .use(ZiggyVue, window.Ziggy)
      .use(i18nVue, {
        resolve: (lang) => resolvePageComponent(`../../lang/${lang}.json`, import.meta.glob('../../lang/*.json')),
      })
      .use(sentry, props.initialPage.props.sentry)
      .mixin({ methods: { route: window.route, ...methods } });

    const sentryErrorHandler = app.config.errorHandler;
    app.config.errorHandler = (error, instance, info) => {
      posthog.captureException(error);
      sentryErrorHandler?.(error, instance, info);
    };

    return app.mount(el);
  },
});
