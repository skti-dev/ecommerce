<template>
  <GeneralFullscreenSlider />
  <Suspense>
    <GeneralSections />
    <template #fallback>
      <div class="ui-error">
        <div class="dot-fire"></div>
      </div>
    </template>
  </Suspense>
</template>

<script>
import { defineComponent, Suspense } from 'vue';
import GeneralFullscreenSlider from '../components/GeneralFullscreenSlider.vue';
import GeneralSections from '../components/GeneralSections.vue';

export default defineComponent({
  components: {
    GeneralFullscreenSlider,
    GeneralSections,
    Suspense,
  },
});
</script>
