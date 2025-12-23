<script setup lang="ts">
// Глобальные настройки приложения
useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} — АвтоСтекло` : 'АвтоСтекло — Интернет-магазин автомобильных стекол'
  }
})
</script>

<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>


