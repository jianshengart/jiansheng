<template>
  <div>
    <UButton
      :to="work?.seriesId ? `/gallery/series/${work.seriesId}` : '/gallery'"
      variant="link"
      color="neutral"
      icon="lucide:arrow-left"
      class="mb-4 px-0"
      :label="work?.seriesId ? 'Back to series' : 'Back to gallery'"
    />

    <UEmpty
      v-if="error"
      icon="lucide:triangle-alert"
      title="Failed to load this work"
      variant="naked"
      description="Please try again later."
    />

    <UEmpty
      v-else-if="status === 'success' && !work"
      icon="lucide:file-x"
      title="Work not found"
      variant="naked"
      description="This gallery item does not exist or has been removed."
    />

    <div v-else-if="work" class="animate-fade-in grid gap-4 md:gap-8 md:grid-cols-5">
      <div class="md:col-span-3">
        <ImageGallery :images="work.images" />
      </div>

      <div class="md:col-span-2">
        <div class="md:sticky top-[calc(var(--ui-header-height)+1px)] flex flex-col gap-4 md:gap-8">
          <UCard>
            <div class="flex flex-col gap-3">
              <h1 class="text-4xl font-extrabold font-tc-serif">
                {{ work.title }}
              </h1>

              <p v-if="work.titleEnglish" class="text-muted text-xl font-latin-text-serif">
                {{ work.titleEnglish }}
              </p>

              <dl
                v-if="work.year || work.material || work.dimensions"
                class="mt-2 space-y-2 text-md text-muted"
              >
                <div v-if="work.year">
                  <dt class="font-medium text-toned">Year</dt>
                  <dd>{{ work.year }}</dd>
                </div>
                <div v-if="work.material">
                  <dt class="font-medium text-toned">Material</dt>
                  <dd>{{ work.material }}</dd>
                </div>
                <div v-if="work.dimensions">
                  <dt class="font-medium text-toned">Dimensions</dt>
                  <dd>{{ work.dimensions }}</dd>
                </div>
              </dl>
            </div>
          </UCard>

          <UPageCard v-if="work.description" title="Work Description">
            <MarkdownViewer :markdown="work.description" />
          </UPageCard>
        </div>
      </div>
    </div>

    <div v-if="relatedProducts?.length" class="mt-10 md:mt-20">
      <h2 class="text-xl font-bold mb-4">Related Products</h2>

      <div class="flex gap-4 overflow-x-auto p-px">
        <NuxtLink
          v-for="product in relatedProducts"
          :key="product.id"
          :to="`/shop/${product.id}`"
          class="block"
        >
          <UCard :ui="{ body: 'p-2!' }">
            <div class="flex flex-col gap-2">
              <NuxtImg
                v-if="product.images[0]?.url"
                :src="product.images[0].url"
                class="size-40 md:size-48 object-cover shrink-0"
              />
              <div
                v-else
                class="bg-muted size-40 md:size-48 items-center justify-center flex shrink-0"
              >
                <Icon name="lucide:image-off" size="20" />
              </div>

              <div>
                <p class="font-semibold truncate">
                  {{ product.name }}
                </p>
                <p v-if="product.unitAmount != null && product.currency" class="text-sm text-muted">
                  {{ formatPrice(product.unitAmount, product.currency) }}
                </p>
              </div>
            </div>
          </UCard>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query';

const route = useRoute();
const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();

const workId = computed(() => Number(route.params.id));

if (!Number.isInteger(workId.value) || workId.value <= 0) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found' });
}

const workQuery = () => $orpc.work.get.queryOptions({ input: { id: workId.value } });
const relatedQuery = () =>
  $orpc.product.getRelated.queryOptions({ input: { workId: workId.value } });
if (import.meta.server) {
  await Promise.all([
    queryClient.prefetchQuery(workQuery()),
    queryClient.prefetchQuery(relatedQuery()),
  ]);
}
const { data: work, status, error } = useQuery(workQuery);
const { data: relatedProducts } = useQuery(relatedQuery);

useSeoMeta({
  title: () => work.value?.titleEnglish || work.value?.title || 'Gallery Item',
  description: () => (work.value?.description ? toPlainText(work.value.description) : undefined),
});
</script>
