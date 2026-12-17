<template>
  <Suspense>
    <GeneralSingleProduct />
  </Suspense>
</template>

<script>
import { defineComponent, Suspense } from 'vue';
import GeneralSingleProduct from '@/components/GeneralSingleProduct.vue';

export default defineComponent({
  components: {
    GeneralSingleProduct,
    Suspense,
  },
});
</script>
