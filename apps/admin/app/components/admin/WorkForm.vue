<template>
  <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
    <UFormField label="标题" name="title">
      <UInput v-model="state.title" class="w-full" />
    </UFormField>

    <UFormField label="英文标题" name="titleEnglish">
      <UInput v-model="state.titleEnglish" class="w-full" />
    </UFormField>

    <UFormField label="描述" name="description">
      <AdminMarkdownEditor v-model="state.description" placeholder="输入作品描述..." />
    </UFormField>

    <UFormField label="系列" name="seriesId">
      <USelect
        v-model="state.seriesId"
        :items="seriesOptions"
        placeholder="选择系列"
        class="w-full"
      />
    </UFormField>

    <UFormField label="年份" name="year">
      <UInputNumber v-model="state.year" :format-options="{ useGrouping: false }" class="w-full" />
    </UFormField>

    <UFormField label="材料" name="material">
      <UInput v-model="state.material" class="w-full" />
    </UFormField>

    <UFormField label="尺寸" name="dimensions">
      <UInput v-model="state.dimensions" class="w-full" />
    </UFormField>

    <AdminImageField v-model="files" :images="work?.images" :delete-image="deleteImage" />

    <UButton type="submit" :loading="loading" :label="work ? '保存' : '创建'" />
  </UForm>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import * as z from 'zod';

import type { RouterOutput } from '~/types/orpc';

/** Edits the given work, or creates a new one if there is none. */
const { work } = defineProps<{
  work?: RouterOutput['work']['list'][number];
}>();
const emit = defineEmits<{ saved: [] }>();

const schema = z.object({
  title: z.string().min(1, '请输入标题'),
  titleEnglish: z.string(),
  description: z.string(),
  seriesId: z.number().int().positive().nullish(),
  year: z.number().int().positive().nullish(),
  material: z.string(),
  dimensions: z.string(),
});

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const { data: seriesList } = useQuery($orpc.work.listSeries.queryOptions());

const seriesOptions = computed(() => [
  { label: '不分配系列', value: null },
  ...(seriesList.value ?? []).map((series) => ({
    label: formatBilingualTitle(series),
    value: series.id,
  })),
]);

const initialState = (): z.infer<typeof schema> => ({
  title: work?.title ?? '',
  titleEnglish: work?.titleEnglish ?? '',
  description: work?.description ?? '',
  seriesId: work?.seriesId,
  year: work?.year,
  material: work?.material ?? '',
  dimensions: work?.dimensions ?? '',
});

const state = reactive(initialState());
const files = ref<File[]>([]);
const loading = ref(false);

async function deleteImage(id: number) {
  await $orpc.work.deleteImage.call({ id });
  await queryClient.invalidateQueries({ queryKey: $orpc.work.key() });
}

async function onSubmit() {
  loading.value = true;
  try {
    const values = {
      title: state.title,
      titleEnglish: state.titleEnglish || null,
      description: state.description || null,
      seriesId: state.seriesId ?? null,
      year: state.year ?? null,
      material: state.material || null,
      dimensions: state.dimensions || null,
      imageIds: await uploadImages(files.value, (input) => $orpc.work.createImage.call(input)),
    };

    if (work) {
      await $orpc.work.update.call({ id: work.id, ...values });
      toast.add({ title: '修改成功', description: '成功修改作品', color: 'success' });
    } else {
      await $orpc.work.create.call(values);
      toast.add({ title: '新建成功', description: '成功新建新作品', color: 'success' });
      Object.assign(state, initialState());
    }
    files.value = [];

    emit('saved');
    await queryClient.invalidateQueries({ queryKey: $orpc.work.key() });
  } catch (error) {
    useErrorHandler(error);
  } finally {
    loading.value = false;
  }
}
</script>
