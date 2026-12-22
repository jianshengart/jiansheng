<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="作品管理" />
      <UDashboardToolbar>
        <template #left>
          <!-- Kept mounted so that closing the dialog does not discard the draft -->
          <UModal v-model:open="seriesModalOpen" title="新建系列" :unmount-on-hide="false">
            <UButton color="neutral" variant="soft" icon="lucide:folder-plus" label="新建系列" />

            <template #body>
              <AdminSeriesForm @saved="seriesModalOpen = false" />
            </template>
          </UModal>

          <UModal v-model:open="workModalOpen" title="新建作品" :unmount-on-hide="false">
            <UButton color="neutral" variant="soft" icon="lucide:plus" label="新建作品" />

            <template #body>
              <AdminWorkForm @saved="workModalOpen = false" />
            </template>
          </UModal>
        </template>
      </UDashboardToolbar>
    </template>
    <template #body>
      <div class="mb-8">
        <h2 class="mb-4 text-lg font-semibold">系列列表</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AdminSeriesCard v-for="series in seriesList" :key="series.id" :series="series" />
        </div>
      </div>

      <div class="grid grid-cols-5 gap-4">
        <AdminWorkCard v-for="work in works" :key="work.id" :work="work" />
      </div>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';

const { $orpc } = useNuxtApp();

const { data: works } = useQuery($orpc.work.list.queryOptions());
const { data: seriesList } = useQuery($orpc.work.listSeries.queryOptions());

const workModalOpen = ref(false);
const seriesModalOpen = ref(false);
</script>
