<template>
  <span class="absolute top-0">
    <UModal v-model:open="modalOpen" title="修改活动">
      <UButton variant="subtle" color="neutral" icon="lucide:edit" aria-label="编辑" />

      <template #body>
        <AdminArtActivityForm :activity="activity" @saved="modalOpen = false" />
      </template>
    </UModal>

    <AdminDeleteConfirm message="确定要删除这个活动吗？" :action="deleteActivity" />
  </span>
</template>

<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';

import type { RouterOutput } from '~/types/orpc';

const { activity } = defineProps<{
  activity: RouterOutput['artActivity']['list'][number];
}>();

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const modalOpen = ref(false);

async function deleteActivity() {
  await $orpc.artActivity.delete.call({ id: activity.id });
  toast.add({ title: '删除成功', color: 'success' });
  await queryClient.invalidateQueries({ queryKey: $orpc.artActivity.key() });
}
</script>
