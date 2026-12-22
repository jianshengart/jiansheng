<template>
  <UCard v-for="image in images" :key="image.id" :ui="{ body: 'p-2!' }">
    <div class="flex gap-2 items-center">
      <NuxtImg :src="image.url" class="w-10 aspect-square" />
      <span class="font-mono text-xs">
        {{ image.fileName }}
      </span>
      <div class="flex-1" />
      <AdminDeleteConfirm
        message="确定要删除这张图片吗？"
        size="xs"
        :action="() => deleteImage(image.id)"
      />
    </div>
  </UCard>

  <UFormField name="image" :label="images.length ? '添加图片' : '图片'">
    <UFileUpload
      v-model="files"
      icon="i-lucide-image"
      label="拖拽图片上传"
      description="SVG, PNG, JPG or GIF"
      layout="list"
      multiple
      :interactive="false"
      class="w-full min-h-48"
    >
      <template #actions="{ open }">
        <UButton
          label="选择图片"
          icon="lucide:upload"
          color="neutral"
          variant="outline"
          @click="open()"
        />
      </template>

      <template #files-bottom="{ removeFile, files: selectedFiles }">
        <UButton
          v-if="selectedFiles?.length"
          label="全部删除"
          color="neutral"
          size="sm"
          variant="outline"
          class="ml-auto"
          @click="removeFile()"
        />
      </template>
    </UFileUpload>
  </UFormField>
</template>

<script setup lang="ts">
/** New files to upload when the form is submitted. */
const files = defineModel<File[]>({ required: true });

const { images = [] } = defineProps<{
  /** Images that are already saved. Deleting one takes effect immediately. */
  images?: { id: number; url: string; fileName: string | null }[];
  deleteImage: (id: number) => Promise<unknown>;
}>();
</script>
