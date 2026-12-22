<template>
  <UPage>
    <LayoutHeader transparent />

    <div class="min-h-[calc(100vh-var(--ui-header-height))] pt-5">
      <slot />
    </div>

    <LayoutFooter />
  </UPage>
</template>
