<template>
  <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
    <UFormField label="名称" name="name">
      <UInput v-model="state.name" class="w-full" />
    </UFormField>

    <UFormField label="描述" name="description">
      <AdminMarkdownEditor v-model="state.description" placeholder="输入商品描述..." />
    </UFormField>

    <UFormField label="价格（分）" name="unitAmount" description="以货币最小单位计，如 CAD 的分">
      <UInputNumber v-model="state.unitAmount" :min="0" class="w-full" />
    </UFormField>

    <UFormField label="上架" name="active">
      <USwitch v-model="state.active" />
    </UFormField>

    <UFormField label="关联作品" name="workId">
      <USelect v-model="state.workId" :items="workOptions" placeholder="选择作品" class="w-full" />
    </UFormField>

    <AdminImageField v-model="files" :images="product?.images" :delete-image="deleteImage" />

    <UButton type="submit" :loading="loading" :label="product ? '保存' : '创建'" />
  </UForm>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import * as z from 'zod';

import type { RouterOutput } from '~/types/orpc';

/** Edits the given product, or creates a new one if there is none. */
const { product } = defineProps<{
  product?: RouterOutput['product']['list'][number];
}>();
const emit = defineEmits<{ saved: [] }>();

const schema = z.object({
  name: z.string().min(1, '请输入名称'),
  description: z.string(),
  workId: z.number().int().positive().nullish(),
  unitAmount: z.number('请输入价格').int().nonnegative('请输入价格'),
  active: z.boolean(),
});

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const { data: works } = useQuery($orpc.work.listIdAndTitle.queryOptions());

const workOptions = computed(() => [
  { label: '不关联作品', value: null },
  ...(works.value ?? []).map((work) => ({ label: formatBilingualTitle(work), value: work.id })),
]);

const initialState = (): z.infer<typeof schema> => ({
  name: product?.name ?? '',
  description: product?.description ?? '',
  workId: product?.workId,
  unitAmount: product?.unitAmount ?? 0,
  active: product?.active ?? true,
});

const state = reactive(initialState());
const files = ref<File[]>([]);
const loading = ref(false);

async function deleteImage(id: number) {
  await $orpc.product.deleteImage.call({ id });
  await queryClient.invalidateQueries({ queryKey: $orpc.product.key() });
}

async function onSubmit() {
  loading.value = true;
  try {
    const values = {
      name: state.name,
      description: state.description || null,
      workId: state.workId ?? null,
      unitAmount: state.unitAmount,
      active: state.active,
      imageIds: await uploadImages(files.value, (input) => $orpc.product.createImage.call(input)),
    };

    if (product) {
      await $orpc.product.update.call({ id: product.id, ...values });
      toast.add({ title: '修改成功', description: '成功修改商品', color: 'success' });
    } else {
      await $orpc.product.create.call(values);
      toast.add({ title: '新建成功', description: '成功新建商品', color: 'success' });
      Object.assign(state, initialState());
    }
    files.value = [];

    emit('saved');
    await queryClient.invalidateQueries({ queryKey: $orpc.product.key() });
  } catch (error) {
    useErrorHandler(error);
  } finally {
    loading.value = false;
  }
}
</script>
