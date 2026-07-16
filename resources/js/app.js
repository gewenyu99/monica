import './bootstrap';
import '../css/app.css';

import { createSSRApp, h } from 'vue';
import { createInertiaApp, router } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { ZiggyVue } from 'ziggy-js';
import { i18nVue } from 'laravel-vue-i18n';
import { sentry } from './sentry';
import methods from './methods';

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Monica';

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) => resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
  progress: {
    color: '#4B5563',
  },
  async setup({ el, App, props, plugin }) {
    let posthog;

    if (typeof window !== 'undefined') {
      ({ default: posthog } = await import('posthog-js'));

      posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN, {
        api_host: import.meta.env.VITE_POSTHOG_HOST,
      });

      const syncPostHogUser = (page) => {
        const user = page.props.auth?.user;

        if (user?.id) {
          posthog.identify(String(user.id), {
            email: user.email,
            name: user.name,
          });
        } else {
          posthog.reset();
        }
      };

      syncPostHogUser(props.initialPage);
      router.on('success', (event) => syncPostHogUser(event.detail.page));
    }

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

    vueApp.config.errorHandler = (error) => {
      posthog?.captureException(error);
    };

    return vueApp.mount(el);
  },
});
