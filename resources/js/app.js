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

posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN, {
  api_host: import.meta.env.VITE_POSTHOG_HOST,
});

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Monica';

const identifyUser = (user) => {
  if (!user) {
    return;
  }

  posthog.identify(user.id, {
    email: user.email,
    name: user.name,
    is_account_administrator: user.is_account_administrator,
  });
};

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    identifyUser(props.initialPage.props.posthogUser);

    router.on('navigate', (event) => {
      identifyUser(event.detail.page.props.posthogUser);
    });

    const vueApp = createSSRApp({
      mounted() {
        this.$nextTick().then(() => {
          sentry.setContext(this);
        });
      },
      render: () => h(App, props),
    });

    vueApp.config.errorHandler = (err) => {
      posthog.captureException(err);
    };

    return vueApp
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
