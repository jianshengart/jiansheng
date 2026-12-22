<template>
  <div>
    <UButton to="/shop" variant="link" color="neutral" icon="lucide:arrow-left" class="mb-4 px-0">
      Back to shop
    </UButton>

    <UEmpty
      v-if="error"
      icon="lucide:triangle-alert"
      title="Failed to load this product"
      variant="naked"
      description="Please try again later."
    />

    <UEmpty
      v-else-if="status === 'success' && !product"
      icon="lucide:file-x"
      title="Product not found"
      variant="naked"
      description="This product does not exist or has been removed."
    />

    <div v-else-if="product" class="animate-fade-in grid gap-4 md:gap-8 md:grid-cols-5">
      <div class="md:col-span-3">
        <ImageGallery :images="product.images" />

        <UPageCard
          v-if="product.description"
          title="Description"
          class="hidden md:block mt-4 md:mt-8"
        >
          <MarkdownViewer :markdown="product.description" />
        </UPageCard>
      </div>

      <div class="md:col-span-2">
        <div class="md:sticky top-[calc(var(--ui-header-height)+1px)] flex flex-col gap-4 md:gap-8">
          <UCard>
            <div class="flex flex-col gap-4 md:gap-8">
              <h1 class="text-4xl font-extrabold font-tc-serif">
                {{ product.name }}
              </h1>

              <dl class="space-y-2 text-md text-muted">
                <div v-if="product.unitAmount != null && product.currency">
                  <dt>Price:</dt>
                  <dd class="text-2xl text-toned font-semibold font-latin-text-serif">
                    {{ formatPrice(product.unitAmount, product.currency) }}
                  </dd>
                </div>
                <div>
                  <dt>Quantity:</dt>
                  <dd class="mt-2">
                    <UInputNumber v-model="quantity" :min="1" class="w-24" />
                  </dd>
                </div>
              </dl>
            </div>
            <template #footer>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-4">
                <UButton
                  class="w-full"
                  size="lg"
                  icon="lucide:shopping-cart"
                  label="Add to Cart"
                  @click="addToCart"
                />
                <UButton
                  class="w-full"
                  size="lg"
                  variant="soft"
                  icon="lucide:credit-card"
                  label="Shop Now"
                  :loading="checkoutLoading"
                  @click="shopNow"
                />
              </div>
            </template>
          </UCard>

          <UPageCard v-if="product.description" title="Description" class="block md:hidden">
            <MarkdownViewer :markdown="product.description" />
          </UPageCard>

          <UCard>
            <UAccordion :items="items" />
          </UCard>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui';
import { useQuery, useQueryClient } from '@tanstack/vue-query';

const route = useRoute();
const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();

const items: AccordionItem[] = [
  {
    label: 'PACKING',
    content:
      'All orders are carefully packed in eco-friendly materials to ensure they arrive in perfect condition. We use recycled boxes and biodegradable packing peanuts whenever possible.',
  },
  {
    label: 'SHIPPING',
    content:
      'We offer free standard shipping on all orders. Expedited shipping options are available at checkout.',
  },
  {
    label: 'RETURNS',
    content:
      'We offer a 30-day return policy on all products. Items must be in their original condition and packaging.',
  },
  {
    label: 'CARING FOR YOUR PRODUCT',
    content:
      'To keep your product looking its best, we recommend spot cleaning with a damp cloth. Avoid using harsh chemicals or abrasive materials.',
  },
];

const productId = computed(() => Number(route.params.id));

if (!Number.isInteger(productId.value) || productId.value <= 0) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found' });
}
const quantity = ref(1);

const productQuery = () => $orpc.product.get.queryOptions({ input: { id: productId.value } });
if (import.meta.server) {
  await queryClient.prefetchQuery(productQuery());
}
const { data: product, status, error } = useQuery(productQuery);

const cart = useCartStore();
const toast = useToast();
const { checkout, checkoutLoading } = useCheckout();

function addToCart() {
  if (!product.value) return;
  cart.addItem(product.value, quantity.value);
  toast.add({
    title: 'Added to cart',
    description: `${product.value.name} has been added to your cart.`,
    color: 'success',
  });
}

async function shopNow() {
  if (!product.value) return;
  await checkout([{ productId: product.value.id, quantity: quantity.value }]);
}

useSeoMeta({
  title: () => product.value?.name || 'Product',
  description: () => (product.value ? toPlainText(product.value.description) : undefined),
});
</script>
