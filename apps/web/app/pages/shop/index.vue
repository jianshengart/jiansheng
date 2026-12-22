<template>
  <div>
    <UEmpty
      v-if="error"
      icon="lucide:triangle-alert"
      title="Failed to load products"
      variant="naked"
      description="Please try again later."
    />

    <UEmpty
      v-else-if="status === 'success' && (!products || products.length === 0)"
      icon="lucide:shopping-bag"
      title="No products available"
      variant="naked"
      description="Check back later for new items."
    />

    <div
      v-else
      :class="{ 'opacity-0': status === 'pending', 'animate-fade-in': status !== 'pending' }"
      class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6"
    >
      <NuxtLink
        v-for="product in products"
        :key="product.id"
        :to="`/shop/${product.id}`"
        class="block group"
      >
        <UCard :ui="{ body: 'p-2!' }">
          <CoverImage :src="product.images[0]?.url" />

          <div class="py-2 px-1 space-y-1">
            <h3 class="font-semibold font-latin-text-serif text-lg truncate">
              {{ product.name }}
            </h3>
            <p v-if="product.unitAmount != null && product.currency" class="text-sm text-muted">
              {{ formatPrice(product.unitAmount, product.currency) }}
            </p>
          </div>
        </UCard>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query';

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();

const productListQuery = $orpc.product.list.queryOptions();
if (import.meta.server) {
  await queryClient.prefetchQuery(productListQuery);
}
const { data: products, status, error } = useQuery(productListQuery);

useSeoMeta({
  title: 'Shop',
  description: 'Browse and purchase artworks by Jiansheng.',
});
</script>
