<template>
  <UPage>
    <LayoutHeader />

    <UContainer class="min-h-[calc(100vh-var(--ui-header-height))] pt-5">
      <slot />
    </UContainer>

    <LayoutFooter />
  </UPage>
</template>
