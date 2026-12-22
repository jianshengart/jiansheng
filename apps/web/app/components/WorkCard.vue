<template>
  <NuxtLink :to="`/gallery/${work.id}`" class="block">
    <UCard :ui="{ body: 'p-2!' }">
      <CoverImage :src="work.images[0]?.url" />
    </UCard>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { RouterOutput } from '~/types/orpc';

type Series = NonNullable<RouterOutput['work']['getSeries']>;

const { work } = defineProps<{
  work: Series['works'][number];
}>();
</script>
