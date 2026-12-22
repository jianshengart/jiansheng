<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="商品管理" />
      <UDashboardToolbar>
        <template #left>
          <!-- Kept mounted so that closing the dialog does not discard the draft -->
          <UModal v-model:open="modalOpen" title="新建商品" :unmount-on-hide="false">
            <UButton color="neutral" variant="soft" icon="lucide:plus" label="新建商品" />

            <template #body>
              <AdminProductForm @saved="modalOpen = false" />
            </template>
          </UModal>
        </template>
      </UDashboardToolbar>
    </template>
    <template #body>
      <div class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <AdminProductCard v-for="product in products" :key="product.id" :product="product" />
      </div>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';

const { $orpc } = useNuxtApp();

const { data: products } = useQuery($orpc.product.list.queryOptions());

const modalOpen = ref(false);
</script>
