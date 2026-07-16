let posthogInstance;

export async function initPosthog() {
  if (typeof window === 'undefined' || posthogInstance) {
    return posthogInstance;
  }

  const { default: posthog } = await import('posthog-js');
  posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN, {
    api_host: import.meta.env.VITE_POSTHOG_HOST,
  });
  posthogInstance = posthog;

  return posthogInstance;
}

export async function capturePosthog(event, properties) {
  const posthog = await initPosthog();
  posthog?.capture(event, properties);
}

export function identifyPosthogUser(user) {
  if (!user?.id) {
    return;
  }

  initPosthog().then((posthog) => {
    posthog?.identify(String(user.id), {
      email: user.email,
      name: user.name,
    });
  });
}

export function resetPosthogUser() {
  initPosthog().then((posthog) => {
    posthog?.reset();
  });
}
