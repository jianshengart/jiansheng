<template>
  <UDashboardPanel id="admin-orders">
    <template #header>
      <UDashboardNavbar title="订单管理" />
    </template>

    <template #body>
      <!-- Orders table -->
      <UTable
        :data="data?.orders ?? []"
        :columns="columns"
        :loading="isLoading"
        class="shrink-0"
        :ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0',
          th: 'first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default',
        }"
        @select="onRowSelect"
      >
        <template #shippingStatus-cell="{ row }">
          <UBadge
            v-bind="shippingStatusDisplay[row.original.shippingStatus]"
            variant="subtle"
            size="sm"
          />
        </template>

        <template #actions-cell="{ row }">
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-arrow-right"
            size="sm"
            :to="`/orders/${row.original.id}`"
            @click.stop
          />
        </template>
      </UTable>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-4">
        <UButton
          v-if="cursors.length > 0"
          variant="soft"
          color="neutral"
          icon="i-lucide-chevron-left"
          label="上一页"
          @click="prevPage"
        />
        <span v-else />
        <UButton
          v-if="data?.hasMore"
          variant="soft"
          color="neutral"
          icon="i-lucide-chevron-right"
          trailing
          label="下一页"
          @click="nextPage"
        />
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
const router = useRouter();

const UBadge = resolveComponent('UBadge');

type Order = RouterOutput['order']['list']['orders'][number];

const PAGE_SIZE = 25;
/** Cursors of the visited pages, ending with the current one. The first page has none. */
const cursors = ref<string[]>([]);

const { data, status } = useQuery(() =>
  $orpc.order.list.queryOptions({
    input: { limit: PAGE_SIZE, startingAfter: cursors.value.at(-1) },
  }),
);

const isLoading = computed(() => status.value === 'pending');

const columns: TableColumn<Order>[] = [
  {
    accessorKey: 'createdAt',
    header: '时间',
    id: 'date',
    cell: ({ row }) => formatDateTime(row.original.createdAt),
  },
  {
    accessorKey: 'customerName',
    header: '客户',
    cell: ({ row }) => row.original.customerName || '–',
  },
  {
    accessorKey: 'amountTotal',
    header: () => h('div', { class: 'text-right' }, '金额'),
    id: 'amount',
    cell: ({ row }) => {
      const formatted = formatAmount(row.original.amountTotal, row.original.currency);
      return h('div', { class: 'text-right font-medium' }, formatted);
    },
  },
  {
    accessorKey: 'status',
    header: '支付',
    id: 'paymentStatus',
    cell: ({ row }) => {
      const { label, color } = getPaymentStatusDisplay(row.original.status);
      return h(UBadge, { variant: 'subtle', color, label });
    },
  },
  {
    accessorKey: 'shippingStatus',
    header: '物流',
    id: 'shippingStatus',
  },
  {
    id: 'actions',
    header: '',
  },
];

function onRowSelect(_event: Event, row: { original: Order }) {
  router.push(`/orders/${row.original.id}`);
}

// --- Pagination ---
function nextPage() {
  if (data.value?.lastId) {
    cursors.value.push(data.value.lastId);
  }
}

function prevPage() {
  cursors.value.pop();
}
</script>
