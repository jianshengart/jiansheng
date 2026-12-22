<template>
  <UPageCard
    variant="subtle"
    :ui="{
      container: 'gap-y-1.5',
      wrapper: 'items-start',
      leading: 'p-2.5 rounded-full bg-primary/10 ring ring-inset ring-primary/25 flex-col',
      title: 'font-normal text-muted text-xs uppercase',
    }"
    class="lg:rounded-none first:rounded-l-lg last:rounded-r-lg hover:z-1"
  >
    <div class="flex items-center gap-2 text-2xl font-semibold text-highlighted">
      <slot />
    </div>
  </UPageCard>
</template>
