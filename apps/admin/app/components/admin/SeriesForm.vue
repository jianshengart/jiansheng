<template>
  <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
    <UFormField label="标题" name="title">
      <UInput v-model="state.title" class="w-full" />
    </UFormField>

    <UFormField label="英文标题" name="titleEnglish">
      <UInput v-model="state.titleEnglish" class="w-full" />
    </UFormField>

    <UFormField label="描述" name="description">
      <AdminMarkdownEditor v-model="state.description" placeholder="输入系列描述..." />
    </UFormField>

    <UButton type="submit" :loading="loading" :label="series ? '保存修改' : '创建系列'" />
  </UForm>
</template>

<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import * as z from 'zod';

import type { RouterOutput } from '~/types/orpc';

/** Edits the given series, or creates a new one if there is none. */
const { series } = defineProps<{
  series?: RouterOutput['work']['listSeries'][number];
}>();
const emit = defineEmits<{ saved: [] }>();

const schema = z.object({
  title: z.string().min(1, '请输入标题'),
  titleEnglish: z.string(),
  description: z.string(),
});

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const initialState = (): z.infer<typeof schema> => ({
  title: series?.title ?? '',
  titleEnglish: series?.titleEnglish ?? '',
  description: series?.description ?? '',
});

const state = reactive(initialState());
const loading = ref(false);

async function onSubmit() {
  loading.value = true;
  try {
    const values = {
      title: state.title,
      titleEnglish: state.titleEnglish || null,
      description: state.description || null,
    };

    if (series) {
      await $orpc.work.updateSeries.call({ id: series.id, ...values });
      toast.add({ title: '更新成功', description: '系列已更新', color: 'success' });
    } else {
      await $orpc.work.createSeries.call(values);
      toast.add({ title: '新建成功', description: '成功新建系列', color: 'success' });
      Object.assign(state, initialState());
    }

    emit('saved');
    await queryClient.invalidateQueries({ queryKey: $orpc.work.key() });
  } catch (error) {
    useErrorHandler(error);
  } finally {
    loading.value = false;
  }
}
</script>
