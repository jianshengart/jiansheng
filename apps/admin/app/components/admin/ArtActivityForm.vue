<template>
  <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
    <UFormField label="标题" name="title">
      <UInput v-model="state.title" class="w-full" />
    </UFormField>

    <UFormField label="简述" name="description">
      <UInput v-model="state.description" class="w-full" />
    </UFormField>

    <UFormField label="描述" name="markdown">
      <AdminMarkdownEditor v-model="state.markdown" placeholder="输入活动描述..." />
    </UFormField>

    <UFormField label="日期">
      <UInputDate v-model="date" class="w-full" />
    </UFormField>

    <AdminImageField v-model="files" :images="activity?.images" :delete-image="deleteImage" />

    <UButton type="submit" :loading="loading" :label="activity ? '保存' : '创建'" />
  </UForm>
</template>

<script setup lang="ts">
import { CalendarDate } from '@internationalized/date';
import type { DateValue } from '@internationalized/date';
import { useQueryClient } from '@tanstack/vue-query';
import * as z from 'zod';

import type { RouterOutput } from '~/types/orpc';

/** Edits the given activity, or creates a new one if there is none. */
const { activity } = defineProps<{
  activity?: RouterOutput['artActivity']['list'][number];
}>();
const emit = defineEmits<{ saved: [] }>();

const schema = z.object({
  title: z.string().min(1, '请输入标题'),
  description: z.string(),
  markdown: z.string(),
});

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const initialState = (): z.infer<typeof schema> => ({
  title: activity?.title ?? '',
  description: activity?.description ?? '',
  markdown: activity?.markdown ?? '',
});

// Dates are stored as midnight UTC, so read them back in UTC to get the same day
const initialDate = () =>
  activity?.date
    ? new CalendarDate(
        activity.date.getUTCFullYear(),
        activity.date.getUTCMonth() + 1,
        activity.date.getUTCDate(),
      )
    : undefined;

const state = reactive(initialState());
const date = shallowRef<DateValue | undefined>(initialDate());
const files = ref<File[]>([]);
const loading = ref(false);

async function deleteImage(id: number) {
  await $orpc.artActivity.deleteImage.call({ id });
  await queryClient.invalidateQueries({ queryKey: $orpc.artActivity.key() });
}

async function onSubmit() {
  loading.value = true;
  try {
    const values = {
      title: state.title,
      description: state.description || null,
      markdown: state.markdown || null,
      date: date.value?.toDate('UTC') ?? null,
      imageIds: await uploadImages(files.value, (input) =>
        $orpc.artActivity.createImage.call(input),
      ),
    };

    if (activity) {
      await $orpc.artActivity.update.call({ id: activity.id, ...values });
      toast.add({ title: '保存成功', color: 'success' });
    } else {
      await $orpc.artActivity.create.call(values);
      toast.add({ title: '新建成功', description: '成功新建活动', color: 'success' });
      Object.assign(state, initialState());
      date.value = initialDate();
    }
    files.value = [];

    emit('saved');
    await queryClient.invalidateQueries({ queryKey: $orpc.artActivity.key() });
  } catch (error) {
    useErrorHandler(error);
  } finally {
    loading.value = false;
  }
}
</script>
