<template>
  <UCarousel
    v-if="images.length > 1"
    v-slot="{ item }"
    loop
    arrows
    :prev="{ variant: 'soft' }"
    :next="{ variant: 'soft' }"
    :items="images"
    :ui="{
      container: '',
      prev: 'sm:start-4',
      next: 'sm:end-4',
    }"
  >
    <LoadingImage
      :src="item.url"
      wrapper-class="relative w-full"
      image-class="w-full object-cover transition-opacity duration-500 ease-in-out"
    />
  </UCarousel>

  <LoadingImage
    v-else-if="images[0]"
    :src="images[0].url"
    wrapper-class="relative w-full"
    image-class="w-full object-cover transition-opacity duration-500 ease-in-out"
  />

  <div v-else class="bg-muted flex h-105 items-center justify-center">
    <Icon name="lucide:image-off" size="40" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  images: { url: string }[];
}>();
</script>
