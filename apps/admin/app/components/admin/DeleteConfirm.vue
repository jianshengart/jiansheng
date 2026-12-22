<template>
  <UPopover>
    <UButton variant="subtle" color="error" icon="lucide:trash" aria-label="删除" v-bind="$attrs" />
    <template #content="{ close }">
      <div class="p-4 space-y-4">
        <p>{{ message }}</p>
        <div class="flex gap-2 justify-end">
          <UButton label="取消" variant="outline" size="sm" @click="close" />
          <UButton
            label="删除"
            color="error"
            size="sm"
            :loading="loading"
            @click="onConfirm(close)"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
// Attributes such as class and size apply to the trigger button
defineOptions({ inheritAttrs: false });

const { action } = defineProps<{
  message: string;
  /** Performs the deletion. The popover stays open if it rejects. */
  action: () => Promise<unknown>;
}>();

const loading = ref(false);

async function onConfirm(close: () => void) {
  loading.value = true;
  try {
    await action();
    close();
  } catch (error) {
    useErrorHandler(error);
  } finally {
    loading.value = false;
  }
}
</script>
