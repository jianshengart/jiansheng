<template>
  <UPage>
    <UDashboardGroup>
      <UDashboardSidebar v-model:open="open" class="bg-elevated/25">
        <template #header>
          <AdminUserMenu />
        </template>

        <UNavigationMenu :items="items" orientation="vertical" tooltip popover />
        <template #footer />
      </UDashboardSidebar>
      <slot />
    </UDashboardGroup>
  </UPage>
</template>

<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui';

const open = ref(false);

const items: NavigationMenuItem[] = [
  { label: '主页', icon: 'i-lucide-house', to: '/' },
  { label: '作品管理', icon: 'i-lucide-image', to: '/works' },
  { label: '商品管理', icon: 'i-lucide-shopping-bag', to: '/products' },
  { label: '订单管理', icon: 'i-lucide-receipt', to: '/orders' },
  { label: '艺术活动', icon: 'i-lucide-palette', to: '/art-activities' },
  { label: '联系表格', icon: 'i-lucide-mail', to: '/contact' },
  { label: '网页内容', icon: 'i-lucide-square-pen', to: '/page-content' },
].map((item) => ({
  ...item,
  onSelect: () => {
    open.value = false;
  },
}));
</script>
