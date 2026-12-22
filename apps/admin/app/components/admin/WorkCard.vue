<template>
  <UPageCard
    :title="work.title"
    :description="work.titleEnglish ?? undefined"
    orientation="vertical"
    reverse
    :ui="{
      container: 'p-0!',
      wrapper: 'px-4! pt-4 lg:pt-0 lg:pb-4',
    }"
  >
    <UModal v-model:open="modalOpen" title="修改作品">
      <UButton
        class="absolute top-3 right-3 z-50"
        variant="subtle"
        color="neutral"
        icon="lucide:edit"
        aria-label="编辑"
      />

      <template #body>
        <AdminWorkForm :work="work" @saved="modalOpen = false" />
      </template>
    </UModal>

    <AdminDeleteConfirm
      message="确定要删除这个作品吗？"
      class="absolute top-3 right-14 z-50"
      :action="deleteWork"
    />

    <AdminCoverImage :src="work.images[0]?.url" />
  </UPageCard>
</template>

<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';

import type { RouterOutput } from '~/types/orpc';

const { work } = defineProps<{
  work: RouterOutput['work']['list'][number];
}>();

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const modalOpen = ref(false);

async function deleteWork() {
  await $orpc.work.delete.call({ id: work.id });
  toast.add({ title: '删除成功', description: '作品已删除', color: 'success' });
  await queryClient.invalidateQueries({ queryKey: $orpc.work.key() });
}
</script>
