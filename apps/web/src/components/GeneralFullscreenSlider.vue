<template>
  <Transition name="fade" mode="out-in">
    <n-flex
      v-if="loadingSlides"
      justify="center"
      align="center"
      style="margin-top: 10px"
    >
      <n-skeleton
        height="350px"
        width="70%"
        style="min-width: 550px"
        :sharp="false"
      />
    </n-flex>
    <carousel
      v-else-if="slides?.length"
      :items-to-show="1"
      :autoplay="3000"
      :pauseAutoplayOnHover="true"
      :i18n="dictionary"
      :wrap-around="slides.length > 1 ? true : false"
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
          <span v-text="slide.label"></span>
        </div>
      </slide>

      <template #addons>
        <navigation />
        <pagination />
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
