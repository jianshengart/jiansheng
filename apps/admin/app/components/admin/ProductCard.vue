<template>
  <UPageCard
    :title="product.name"
    orientation="vertical"
    reverse
    :ui="{
      container: 'p-0!',
      wrapper: 'px-4! pt-4 lg:pt-0 lg:pb-4',
    }"
  >
    <template #footer>
      <div class="flex items-center gap-2">
        <UBadge
          :color="product.active ? 'success' : 'neutral'"
          :label="product.active ? '上架' : '下架'"
          size="sm"
          variant="subtle"
        />
        <span class="text-sm font-semibold">
          {{ formatAmount(product.unitAmount, product.currency) }}
        </span>
      </div>
    </template>

    <UModal v-model:open="modalOpen" title="修改商品">
      <UButton
        class="absolute top-3 right-3 z-50"
        variant="subtle"
        color="neutral"
        icon="lucide:edit"
        aria-label="编辑"
      />

      <template #body>
        <AdminProductForm :product="product" @saved="modalOpen = false" />
      </template>
    </UModal>

    <AdminDeleteConfirm
      message="确定要删除这个商品吗？"
      class="absolute top-3 right-14 z-50"
      :action="deleteProduct"
    />

    <AdminCoverImage :src="product.images[0]?.url" />
  </UPageCard>
</template>

<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';

import type { RouterOutput } from '~/types/orpc';

const { product } = defineProps<{
  product: RouterOutput['product']['list'][number];
}>();

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const modalOpen = ref(false);

async function deleteProduct() {
  await $orpc.product.delete.call({ id: product.id });
  toast.add({ title: '删除成功', description: '商品已删除', color: 'success' });
  await queryClient.invalidateQueries({ queryKey: $orpc.product.key() });
}
</script>
