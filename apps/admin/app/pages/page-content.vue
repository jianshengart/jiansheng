<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="网页内容" />

      <UDashboardToolbar>
        <UNavigationMenu :items="menuItems" highlight class="-mx-1 flex-1" />
      </UDashboardToolbar>
    </template>

    <template #body>
      <UForm
        :schema="schema"
        :state="currentState"
        class="space-y-4 w-full lg:max-w-4xl mx-auto"
        @submit="() => onSubmit(selectedSlug)"
      >
        <UFormField label="标题" name="title">
          <UInput v-model="currentState.title" class="w-full" />
        </UFormField>

        <UFormField label="描述" name="description">
          <UTextarea v-model="currentState.description" :rows="3" class="w-full" />
        </UFormField>

        <UFormField label="Markdown 内容" name="markdown">
          <AdminMarkdownEditor
            v-model="currentState.markdown"
            placeholder="输入页面内容..."
            :ui="{ base: 'p-8 sm:px-16' }"
            class="min-h-80 rounded-none"
          />
        </UFormField>

        <UButton type="submit" :loading="isSaving[selectedSlug]"> 保存 </UButton>
      </UForm>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { PAGE_SLUGS } from '@jiansheng/shared/constants';
import type { PageSlug } from '@jiansheng/shared/constants';
import type { NavigationMenuItem } from '@nuxt/ui';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import * as z from 'zod';

const { $orpc } = useNuxtApp();
const queryClient = useQueryClient();
const toast = useToast();

const schema = z.object({
  title: z.string().min(1, '请输入标题'),
  description: z.string().optional(),
  markdown: z.string().min(1, '请输入内容'),
});

type FormState = z.infer<typeof schema>;

const selectedSlug = ref<PageSlug>('about');

const pageLabels: Record<PageSlug, string> = {
  about: 'About 页面',
  contact: 'Contact 页面',
};

const menuItems = computed<NavigationMenuItem[]>(() =>
  PAGE_SLUGS.map((slug) => ({
    label: pageLabels[slug],
    active: selectedSlug.value === slug,
    onSelect: (e: Event) => {
      e.preventDefault();
      selectedSlug.value = slug;
    },
  })),
);

const states = reactive<Record<PageSlug, FormState>>({
  about: {
    title: '',
    description: '',
    markdown: '',
  },
  contact: {
    title: '',
    description: '',
    markdown: '',
  },
});

const isSaving = reactive<Record<PageSlug, boolean>>({
  about: false,
  contact: false,
});

const currentState = computed(() => states[selectedSlug.value]);

const { data: pages } = useQuery($orpc.pageContent.list.queryOptions());

watch(
  pages,
  (items) => {
    if (!items) {
      return;
    }

    for (const slug of PAGE_SLUGS) {
      const page = items.find((item) => item.slug === slug);
      if (!page) {
        continue;
      }

      states[slug].title = page.title;
      states[slug].description = page.description ?? '';
      states[slug].markdown = page.markdown;
    }
  },
  { immediate: true },
);

async function onSubmit(slug: PageSlug) {
  isSaving[slug] = true;
  try {
    await $orpc.pageContent.upsert.call({
      slug,
      title: states[slug].title,
      description: states[slug].description || null,
      markdown: states[slug].markdown,
    });

    toast.add({ title: '保存成功', description: '网页内容已更新', color: 'success' });
    await queryClient.invalidateQueries({
      queryKey: $orpc.pageContent.list.key({ type: 'query' }),
    });
  } catch (error) {
    useErrorHandler(error);
  } finally {
    isSaving[slug] = false;
  }
}
</script>
