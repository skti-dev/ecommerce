<template>
  <div class="ui-nav-infos">
    <div>
      <GeneralSocialMediaIcons />
    </div>
    <!-- Contêiner fixo: o carrossel mede a própria largura só ao montar -->
    <div v-if="!hideSlider">
      <n-skeleton v-if="loadingUpdates" text :repeat="1" />
      <carousel
        v-else-if="updates?.length"
        class="ui-nav-slider"
        :items-to-show="1"
        :autoplay="autoplayFor(updates)"
        :pauseAutoplayOnHover="true"
        :i18n="dictionary"
        :wrap-around="updates.length > 1"
        :mouse-drag="updates.length > 1"
        :touch-drag="updates.length > 1"
      >
        <slide v-for="(item, index) in updates" :key="`${item.id}_${index}`">
          <span class="ui-nav-message">{{ item.label }}</span>
        </slide>

        <template #addons>
          <navigation v-if="updates.length > 1" />
        </template>
      </carousel>
    </div>
    <div>
      <GeneralToggleTheme />
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import 'vue3-carousel/dist/carousel.css';
import { Carousel, Slide, Navigation } from 'vue3-carousel';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import GeneralToggleTheme from './GeneralToggleTheme.vue';
import GeneralSocialMediaIcons from './GeneralSocialMediaIcons.vue';
import { autoplayFor } from '@/composables/useCarousel';
import { useUpdateStore } from '@/stores/update';
import { NSkeleton } from 'naive-ui';

export default defineComponent({
  props: {
    hideSlider: Boolean,
  },
  setup() {
    const dictionaryStore = useDictionaryStore();

    const { dictionary } = storeToRefs(dictionaryStore);

    const updateStore = useUpdateStore();
    const { updates, loadingUpdates } = storeToRefs(updateStore);

    return {
      dictionary: dictionary.value.components.GeneralHeaderInfos,
      updates,
      loadingUpdates,
      autoplayFor,
    };
  },
  components: {
    GeneralToggleTheme,
    Carousel,
    Slide,
    Navigation,
    GeneralSocialMediaIcons,
    NSkeleton,
  },
});
</script>
