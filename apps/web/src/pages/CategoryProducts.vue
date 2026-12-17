<template>
  <Suspense>
    <GeneralCategoryProducts />
  </Suspense>
</template>

<script>
import { defineComponent, Suspense } from 'vue';
import GeneralCategoryProducts from '@/components/GeneralCategoryProducts.vue';

export default defineComponent({
  components: {
    GeneralCategoryProducts,
    Suspense,
  },
});
</script>
