<template>
  <UDashboardPanel id="admin-home">
    <template #header>
      <UDashboardNavbar title="主页" />
    </template>

    <template #body>
      <!-- Stats row -->
      <UPageGrid class="lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-px">
        <AdminStatCard
          v-for="stat in stats"
          :key="stat.label"
          :icon="stat.icon"
          :title="stat.label"
          :to="stat.to"
        >
          {{ stat.value ?? '–' }}
        </AdminStatCard>
      </UPageGrid>

      <!-- Recent contacts table -->
      <div class="mt-8">
        <h2 class="text-lg font-semibold mb-4">最近联系表格</h2>

        <UTable
          v-if="recentContacts?.length"
          :data="recentContacts"
          :columns="contactColumns"
          :ui="{
            base: 'table-fixed border-separate border-spacing-0',
            thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
            tbody: '[&>tr]:last:[&>td]:border-b-0',
            th: 'first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
            td: 'border-b border-default',
          }"
        >
          <template #unread-cell="{ row }">
            <UIcon
              :name="row.original.unread ? 'i-lucide-mail' : 'i-lucide-mail-open'"
              class="size-5"
              :class="row.original.unread ? 'text-primary' : 'text-muted'"
            />
          </template>

          <template #name-cell="{ row }">
            <span class="font-medium"
              >{{ row.original.firstName }} {{ row.original.lastName }}</span
            >
          </template>

          <template #date-cell="{ row }">
            <span class="text-muted">{{ formatDateTime(row.original.createdAt) }}</span>
          </template>
        </UTable>

        <p v-else class="text-muted">暂无联系表格</p>
      </div>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import { useQuery } from '@tanstack/vue-query';
import { h, resolveComponent } from 'vue';

import type { RouterOutput } from '~/types/orpc';

const { $orpc } = useNuxtApp();

const UBadge = resolveComponent('UBadge');

const { data: countStats } = useQuery($orpc.home.counter.queryOptions());
const { data: contactForms } = useQuery($orpc.contactForm.list.queryOptions());

const stats = computed(() => [
  {
    label: '作品总数',
    value: countStats.value?.workCount,
    icon: 'i-lucide-image',
    to: '/works',
  },
  {
    label: '系列总数',
    value: countStats.value?.seriesCount,
    icon: 'i-lucide-folder',
    to: '/works',
  },
  {
    label: '商品总数',
    value: countStats.value?.productCount,
    icon: 'i-lucide-shopping-bag',
    to: '/products',
  },
  {
    label: '未读消息',
    value: countStats.value?.contactFormCount,
    icon: 'i-lucide-mail',
    to: '/contact',
  },
]);

type ContactForm = RouterOutput['contactForm']['list'][number];

const recentContacts = computed(() => contactForms.value?.slice(0, 5));

const contactColumns: TableColumn<ContactForm>[] = [
  {
    accessorKey: 'unread',
    header: '',
    id: 'unread',
  },
  {
    accessorKey: 'firstName',
    header: '姓名',
    id: 'name',
  },
  {
    accessorKey: 'email',
    header: '邮箱',
  },
  {
    accessorKey: 'subject',
    header: '主题',
  },
  {
    accessorKey: 'unread',
    header: '状态',
    id: 'status',
    cell: ({ row }) => {
      const unread = row.original.unread;
      return h(
        UBadge,
        {
          color: unread ? 'primary' : 'neutral',
          variant: 'subtle',
          class: 'capitalize',
        },
        () => (unread ? '未读' : '已读'),
      );
    },
  },
  {
    accessorKey: 'createdAt',
    header: '时间',
    id: 'date',
  },
];
</script>
