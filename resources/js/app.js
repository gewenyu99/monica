import './bootstrap';
import '../css/app.css';

import { createSSRApp, h } from 'vue';
import { createInertiaApp, router } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { ZiggyVue } from 'ziggy-js';
import { i18nVue } from 'laravel-vue-i18n';
import { sentry } from './sentry';
import methods from './methods';
import posthog from 'posthog-js';

posthog.init(import.meta.env.VITE_POSTHOG_KEY || '', {
  api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
  defaults: '2026-01-30',
});

let posthogUserId = null;
router.on('navigate', (event) => {
  const user = event.detail.page.props.auth?.user;
  if (user) {
    posthog.identify(String(user.id));
    posthogUserId = user.id;
  } else if (posthogUserId !== null) {
    posthog.reset();
    posthogUserId = null;
  }
});

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Monica';

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    const vueApp = createSSRApp({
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

    vueApp.config.errorHandler = (err) => {
      posthog.captureException(err);
    };

    return vueApp.mount(el);
  },
});
