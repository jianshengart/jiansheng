<template>
  <UDashboardPanel id="admin-order-detail">
    <template #header>
      <UDashboardNavbar>
        <template #leading>
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-arrow-left"
            to="/orders"
            class="mr-2"
          />
          <span class="text-lg font-semibold">订单详情</span>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div v-if="isLoading" class="flex items-center justify-center py-24">
        <UIcon name="i-lucide-loader" class="size-6 animate-spin text-muted" />
      </div>

      <div v-else-if="order" class="space-y-6 w-full lg:max-w-4xl mx-auto">
        <!-- Order summary -->
        <UPageGrid class="lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-px">
          <AdminStatCard icon="i-lucide-credit-card" title="金额">
            {{ formatAmount(order.amountTotal, order.currency) }}
          </AdminStatCard>

          <AdminStatCard icon="i-lucide-check-circle" title="支付状态">
            <UBadge v-bind="getPaymentStatusDisplay(order.status)" variant="subtle" size="lg" />
          </AdminStatCard>

          <AdminStatCard icon="i-lucide-truck" title="物流状态">
            <UBadge
              v-bind="shippingStatusDisplay[order.shippingStatus]"
              variant="subtle"
              size="lg"
            />
          </AdminStatCard>
        </UPageGrid>

        <!-- Customer & Shipping Info -->
        <div class="grid gap-6 lg:grid-cols-2">
          <UPageCard title="客户信息">
            <dl class="space-y-3 text-sm">
              <div class="flex justify-between">
                <dt class="text-muted">姓名</dt>
                <dd>{{ order.customerName || '–' }}</dd>
              </div>
              <USeparator />
              <div class="flex justify-between">
                <dt class="text-muted">邮箱</dt>
                <dd>{{ order.customerEmail || '–' }}</dd>
              </div>
              <USeparator />
              <div class="flex justify-between">
                <dt class="text-muted">下单时间</dt>
                <dd>{{ formatDateTime(order.createdAt, { year: 'numeric' }) }}</dd>
              </div>
            </dl>
          </UPageCard>

          <UPageCard title="收货地址">
            <div v-if="order.shippingAddress" class="text-sm leading-relaxed">
              {{ order.shippingAddress }}
            </div>
            <div v-else class="text-sm text-muted">未提供</div>
          </UPageCard>
        </div>

        <!-- Line Items -->
        <UPageCard title="商品明细">
          <UTable :data="order.lineItems" :columns="itemColumns" />
        </UPageCard>

        <!-- Shipping Management -->
        <UPageCard title="物流管理">
          <UForm :state="shippingForm" class="space-y-4" @submit="onShippingSubmit">
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField label="物流状态" name="shippingStatus">
                <USelect
                  v-model="shippingForm.shippingStatus"
                  :items="shippingStatusOptions"
                  class="w-full"
                />
              </UFormField>

              <UFormField label="快递公司" name="carrier">
                <UInput
                  v-model="shippingForm.carrier"
                  placeholder="如 Canada Post, FedEx..."
                  class="w-full"
                />
              </UFormField>

              <UFormField label="快递单号" name="trackingNumber">
                <UInput
                  v-model="shippingForm.trackingNumber"
                  placeholder="输入快递单号"
                  class="w-full"
                />
              </UFormField>

              <UFormField label="备注" name="notes">
                <UTextarea v-model="shippingForm.notes" placeholder="备注信息..." class="w-full" />
              </UFormField>
            </div>

            <div v-if="order.shippedAt || order.deliveredAt" class="text-sm text-muted space-y-1">
              <p v-if="order.shippedAt">
                发货时间: {{ formatDateTime(order.shippedAt, { year: 'numeric' }) }}
              </p>
              <p v-if="order.deliveredAt">
                送达时间: {{ formatDateTime(order.deliveredAt, { year: 'numeric' }) }}
              </p>
            </div>

            <div class="flex justify-end">
              <UButton type="submit" :loading="shippingSubmitLoading" label="保存物流信息" />
            </div>
          </UForm>
        </UPageCard>

        <!-- Stripe Session ID -->
        <div class="text-xs text-muted">Stripe Session: {{ order.id }}</div>
      </div>

      <div v-else class="text-center py-24 text-muted">订单不存在</div>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { SHIPPING_STATUSES } from '@jiansheng/shared/constants';
import type { ShippingStatus } from '@jiansheng/shared/constants';
import type { TableColumn } from '@nuxt/ui';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { h } from 'vue';

import type { RouterOutput } from '~/types/orpc';

const route = useRoute();
const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const sessionId = computed(() => route.params.id as string);

const { data: order, status } = useQuery(() =>
  $orpc.order.get.queryOptions({ input: { id: sessionId.value } }),
);

const isLoading = computed(() => status.value === 'pending');

// --- Line items table ---
type LineItem = RouterOutput['order']['get']['lineItems'][number];

const itemColumns: TableColumn<LineItem>[] = [
  {
    accessorKey: 'description',
    header: '商品',
    cell: ({ row }) => row.original.description || '–',
  },
  {
    accessorKey: 'quantity',
    header: '数量',
    cell: ({ row }) => String(row.original.quantity ?? 0),
  },
  {
    accessorKey: 'amountTotal',
    header: () => h('div', { class: 'text-right' }, '金额'),
    cell: ({ row }) => {
      const formatted = formatAmount(row.original.amountTotal, order.value?.currency ?? null);
      return h('div', { class: 'text-right font-medium' }, formatted);
    },
  },
];

// --- Shipping form ---
const shippingSubmitLoading = ref(false);

const shippingForm = reactive({
  shippingStatus: 'pending' as ShippingStatus,
  trackingNumber: '',
  carrier: '',
  notes: '',
});

const shippingStatusOptions = SHIPPING_STATUSES.map((status) => ({
  label: shippingStatusDisplay[status].label,
  value: status,
}));

// Sync form when order data loads
watch(
  order,
  (o) => {
    if (o) {
      shippingForm.shippingStatus = o.shippingStatus;
      shippingForm.trackingNumber = o.trackingNumber ?? '';
      shippingForm.carrier = o.carrier ?? '';
      shippingForm.notes = o.notes ?? '';
    }
  },
  { immediate: true },
);

async function onShippingSubmit() {
  if (!order.value) return;
  shippingSubmitLoading.value = true;

  try {
    await $orpc.order.updateShipping.call({
      stripeSessionId: order.value.id,
      shippingStatus: shippingForm.shippingStatus,
      trackingNumber: shippingForm.trackingNumber || null,
      carrier: shippingForm.carrier || null,
      notes: shippingForm.notes || null,
    });
    toast.add({ title: '物流状态已更新', color: 'success' });
    await queryClient.invalidateQueries({ queryKey: $orpc.order.key() });
  } catch (err) {
    useErrorHandler(err);
  } finally {
    shippingSubmitLoading.value = false;
  }
}
</script>
