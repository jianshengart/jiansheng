<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="艺术活动管理" />
      <UDashboardToolbar>
        <template #left>
          <!-- Kept mounted so that closing the dialog does not discard the draft -->
          <UModal v-model:open="modalOpen" title="新建活动" :unmount-on-hide="false">
            <UButton color="neutral" variant="soft" icon="lucide:plus" label="新建活动" />

            <template #body>
              <AdminArtActivityForm @saved="modalOpen = false" />
            </template>
          </UModal>
        </template>
      </UDashboardToolbar>
    </template>
    <template #body>
      <UChangelogVersions :indicator-motion="false">
        <UChangelogVersion
          v-for="activity in activities"
          :key="activity.id"
          :title="activity.title"
          :description="activity.description ?? undefined"
          :date="activity.date?.toLocaleDateString('zh-CN', { timeZone: 'UTC' })"
          :image="activity.images[0]?.url ?? ''"
          :ui="{ image: 'p-2 border border-default' }"
        >
          <template #body>
            <div class="space-y-4">
              <MarkdownViewer v-if="activity.markdown" :markdown="activity.markdown" />
              <div class="flex justify-end">
                <AdminArtActivityCard :activity="activity" />
              </div>
            </div>
          </template>
        </UChangelogVersion>
      </UChangelogVersions>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';

const { $orpc } = useNuxtApp();

const { data: activities } = useQuery($orpc.artActivity.list.queryOptions());

const modalOpen = ref(false);
</script>
