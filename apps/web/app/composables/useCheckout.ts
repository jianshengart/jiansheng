import type { RouterInput } from '~/types/orpc';

type CheckoutItems = RouterInput['product']['createCheckoutSession']['items'];

/** Creates a Stripe checkout session and sends the customer to it. */
export function useCheckout() {
  const { $orpc } = useNuxtApp();
  const checkoutLoading = ref(false);

  async function checkout(items: CheckoutItems) {
    checkoutLoading.value = true;
    try {
      const { url } = await $orpc.product.createCheckoutSession.call({ items });
      await navigateTo(url, { external: true });
    } catch (error) {
      useErrorHandler(error);
    } finally {
      checkoutLoading.value = false;
    }
  }

  return { checkout, checkoutLoading };
}
