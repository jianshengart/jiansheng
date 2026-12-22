<template>
  <UCard :ui="{ body: 'space-y-2' }">
    <div class="flex justify-end gap-2 relative">
      <UModal v-model:open="modalOpen" title="编辑系列">
        <UButton
          variant="soft"
          color="neutral"
          icon="lucide:edit"
          aria-label="编辑"
          class="absolute top-3 right-3 z-50"
        />

        <template #body>
          <AdminSeriesForm :series="series" @saved="modalOpen = false" />
        </template>
      </UModal>

      <AdminDeleteConfirm
        :message="`确定要删除系列「${series.title}」吗？`"
        variant="soft"
        class="absolute top-3 right-14 z-50"
        :action="deleteSeries"
      />
    </div>

    <p class="text-2xl font-semibold">
      {{ series.title }}
    </p>
    <p v-if="series.titleEnglish" class="text-sm text-muted font-latin-text-serif">
      {{ series.titleEnglish }}
    </p>
  </UCard>
</template>

<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';

import type { RouterOutput } from '~/types/orpc';

const { series } = defineProps<{
  series: RouterOutput['work']['listSeries'][number];
}>();

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const modalOpen = ref(false);

async function deleteSeries() {
  await $orpc.work.deleteSeries.call({ id: series.id });
  toast.add({ title: '删除成功', description: '系列已删除', color: 'success' });
  await queryClient.invalidateQueries({ queryKey: $orpc.work.key() });
}
</script>
