<template>
  <div class="flex flex-col gap-6 lg:gap-10">
    <NuxtLink v-for="series in seriesList" :key="series.id" :to="`/gallery/series/${series.id}`">
      <UCard>
        <div class="grid gap-6 md:grid-cols-6">
          <div class="col-span-2">
            <h2 class="mt-2 text-4xl font-bold font-tc-serif">
              {{ series.title }}
            </h2>
            <p
              v-if="series.titleEnglish"
              class="mt-1 text-xl text-muted font-latin-serif font-semibold"
            >
              {{ series.titleEnglish }}
            </p>
            <p
              v-if="series.description"
              class="line-clamp-3 mt-4 text-sm leading-relaxed text-muted"
            >
              {{ toPlainText(series.description) }}
            </p>
          </div>

          <div class="col-span-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div v-for="(preview, index) in series.works" :key="preview.id">
              <UCard
                :ui="{ body: 'p-2!' }"
                :class="{
                  'hidden md:block': index === 2,
                  'hidden lg:block': index === 3,
                }"
              >
                <CoverImage :src="preview.images[0]?.url" />
              </UCard>
            </div>
          </div>
        </div>
      </UCard>
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query';

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();

const seriesListQuery = $orpc.work.listSeries.queryOptions();
if (import.meta.server) {
  await queryClient.prefetchQuery(seriesListQuery);
}
const { data: seriesList } = useQuery(seriesListQuery);

useSeoMeta({
  title: 'Gallery',
  description: 'Explore the art series by Jiansheng.',
});
</script>
