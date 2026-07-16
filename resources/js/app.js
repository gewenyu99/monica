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
let identifiedUserId = null;

const syncPostHogIdentity = (pageProps) => {
  const user = pageProps.layoutData?.user ?? pageProps.auth?.user;

  if (!user?.id) {
    if (identifiedUserId !== null) {
      posthog.reset();
      identifiedUserId = null;
    }

    return;
  }

  const userId = String(user.id);
  if (identifiedUserId === userId) {
    return;
  }

  if (identifiedUserId !== null) {
    posthog.reset();
  }

  posthog.identify(userId, {
    email: user.email,
    name: user.name,
  });
  identifiedUserId = userId;
};

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    syncPostHogIdentity(props.initialPage.props);
    router.on('success', (event) => syncPostHogIdentity(event.detail.page.props));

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
