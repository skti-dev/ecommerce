<template>
  <div class="ui-nav-infos">
    <div>
      <GeneralSocialMediaIcons />
    </div>
    <Transition name="fade" mode="out-in">
      <n-skeleton
        class="ui-carousel-desktop"
        v-if="loadingUpdates && !hideSlider"
        text
        :repeat="1"
      />
      <div
        v-else-if="updates?.length > 0 && !hideSlider"
        class="ui-carousel-desktop"
      >
        <carousel
          class="ui-nav-slider"
          :items-to-show="1"
          :autoplay="3000"
          :pauseAutoplayOnHover="true"
          :i18n="dictionary"
          :wrap-around="updates.length > 1 ? true : false"
        >
          <slide v-for="(item, index) in updates" :key="`${item.id}_${index}`">
            {{ item.label }}
          </slide>

          <template #addons>
            <navigation />
          </template>
        </carousel>
      </div>
    </Transition>
    <div class="ui-flex-end">
      <ul class="ui-nav-buttons">
        <li class="ui-link">
          <GeneralToggleTheme />
        </li>
      </ul>
    </div>
  </div>
  <div class="ui-carousel-mobile" v-if="loadingUpdates && !hideSlider">
    <n-skeleton text :repeat="1" />
  </div>
  <div
    v-else-if="updates?.length > 0 && !hideSlider"
    class="ui-carousel-mobile"
  >
    <carousel
      class="ui-nav-slider"
      :items-to-show="1"
      :autoplay="3000"
      :pauseAutoplayOnHover="true"
      :i18n="dictionary"
      :wrap-around="updates.length > 1 ? true : false"
    >
      <slide v-for="(item, index) in updates" :key="`${item.id}_${index}`">
        {{ item.label }}
      </slide>

      <template #addons>
        <navigation />
      </template>
    </carousel>
  </div>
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
import 'vue3-carousel/dist/carousel.css';
import { Carousel, Slide, Navigation } from 'vue3-carousel';
import { Icon } from '@vicons/utils';
import { DarkModeFilled, WbSunnyFilled } from '@vicons/material';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import GeneralToggleTheme from './GeneralToggleTheme.vue';
import GeneralSocialMediaIcons from './GeneralSocialMediaIcons.vue';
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
    };
  },
  components: {
    GeneralToggleTheme,
    Carousel,
    Slide,
    DarkModeFilled,
    WbSunnyFilled,
    Navigation,
    Icon,
    GeneralSocialMediaIcons,
    NSkeleton,
  },
});
</script>
