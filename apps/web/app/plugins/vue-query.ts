import { createHydrationOptions } from '@orpc/tanstack-query';
import type { DehydratedState } from '@tanstack/vue-query';
import { QueryClient, VueQueryPlugin, dehydrate, hydrate } from '@tanstack/vue-query';

export default defineNuxtPlugin({
  name: 'vue-query',
  enforce: 'pre',
  setup(nuxt) {
    const vueQueryState = useState<DehydratedState | null>('vue-query', () => null);
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          // Pages are served from ISR/prerender, so hydrated data can be up to an hour
          // old. Treat it as fresh instead of refetching every query right after
          // hydration (and on every tab focus); the data only changes via the admin app.
          staleTime: Infinity,
          refetchOnWindowFocus: false,
        },
        // Keeps types JSON cannot represent, such as Date, intact between server and client
        ...createHydrationOptions(),
      },
    });

    nuxt.vueApp.use(VueQueryPlugin, { queryClient });

    if (import.meta.server) {
      nuxt.hooks.hook('app:rendered', () => {
        vueQueryState.value = dehydrate(queryClient);
      });
    }

    if (import.meta.client && vueQueryState.value) {
      hydrate(queryClient, vueQueryState.value);
    }
  },
});
