<template>
  <LoadingImage v-if="src" :src="src" />
  <div v-else class="bg-muted flex items-center justify-center aspect-square">
    <Icon name="lucide:image-off" size="40" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  src?: string;
}>();
</script>
