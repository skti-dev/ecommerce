<template>
  <Transition name="fade" mode="out-in">
    <n-flex
      v-if="loadingSlides"
      justify="center"
      align="center"
      style="margin-top: 10px"
    >
      <n-skeleton class="ui-hero" :sharp="false" />
    </n-flex>
    <carousel
      v-else-if="slides?.length"
      class="ui-hero"
      :items-to-show="1"
      :autoplay="autoplayFor(slides)"
      :pauseAutoplayOnHover="true"
      :i18n="dictionary"
      :wrap-around="slides.length > 1"
      :mouse-drag="slides.length > 1"
      :touch-drag="slides.length > 1"
      :class="{ 'ui-hero--single': slides.length === 1 }"
    >
      <slide v-for="slide in slides" :key="slide.id">
        <div
          class="ui-slide-content"
          :style="`background-color: ${slide.backgroundColor}`"
        >
          <n-image
            :src="getUrl(slide.image)"
            :alt="`Visualização referente ao slide: ${slide.label}`"
          />
          <span v-if="slide.label" v-text="slide.label"></span>
        </div>
      </slide>

      <template #addons>
        <navigation v-if="slides.length > 1" />
        <pagination v-if="slides.length > 1" />
      </template>
    </carousel>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 150ms ease-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<script>
import { defineComponent } from 'vue';
import { Carousel, Slide, Pagination, Navigation } from 'vue3-carousel';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { NSkeleton, NFlex, NImage } from 'naive-ui';
import { useSlideStore } from '@/stores/slide';
import { autoplayFor } from '@/composables/useCarousel';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const slideStore = useSlideStore();
    const { slides, loadingSlides } = storeToRefs(slideStore);

    const { getUrl } = useFileUpload();

    return {
      dictionary: dictionary.value.components.GeneralFullScreenSlider,
      slides,
      loadingSlides,
      getUrl,
      autoplayFor,
    };
  },
  components: {
    Carousel,
    Slide,
    Pagination,
    Navigation,
    NSkeleton,
    NFlex,
    NImage,
  },
});
</script>
