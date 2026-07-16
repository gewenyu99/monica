import './bootstrap';
import '../css/app.css';

import { createSSRApp, h } from 'vue';
import { createInertiaApp, router } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { ZiggyVue } from 'ziggy-js';
import { i18nVue } from 'laravel-vue-i18n';
import { sentry } from './sentry';
import methods from './methods';
import { identifyPosthogUser, initPosthog, resetPosthogUser } from './posthog';

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Monica';

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  setup({ el, App, props, plugin }) {
    initPosthog();
    identifyPosthogUser(props.initialPage.props.auth?.user);

    router.on('success', (event) => {
      const user = event.detail.page.props.auth?.user;

      if (user) {
        identifyPosthogUser(user);
      } else {
        resetPosthogUser();
      }
    });

    const app = createSSRApp({
      errorCaptured(error) {
        initPosthog().then((posthog) => {
          posthog?.captureException(error);
        });
        return false;
      },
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

    app.config.errorHandler = (error) => {
      initPosthog().then((posthog) => {
        posthog?.captureException(error);
      });
    };

    return app.mount(el);
  },
});
