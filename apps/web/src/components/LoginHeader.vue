<template>
  <n-flex vertical :size="[0, 0]">
    <GeneralHeaderInfos :hideSlider="true" />
    <n-layout-header
      class="ui-store-header"
      :style="
        theme === themes.light
          ? `background-color: ${colors.light.primary}`
          : ''
      "
    >
      <router-link to="/" aria-label="Ir para tela inicial">
        <div class="ui-logo">
          <n-skeleton v-if="loadingInformation" width="100px" height="30px" />
          <n-text
            v-else-if="
              !information.brandImage && !information.brandImageDarkMode
            "
            >{{ information.brandName }}</n-text
          >
          <span v-else class="ui-logo-img">
            <img
              :src="currentImage"
              :alt="`Logo da marca: ${information.brandName}`"
            />
          </span>
        </div>
      </router-link>
    </n-layout-header>
  </n-flex>
</template>

<script>
import { computed, defineComponent, onMounted } from 'vue';
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { NLayoutHeader, NFlex, NText, NSkeleton } from 'naive-ui';
import { useInformationStore } from '@/stores/information';
import GeneralHeaderInfos from './GeneralHeaderInfos.vue';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  setup() {
    const themeStore = useThemeStore();
    const { themes, colors } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const { getUrl } = useFileUpload();

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;
    const { information, loadingInformation } = storeToRefs(informationStore);

    const currentImage = computed(() => {
      const hasLightImage = information.value.brandImage;
      const hasDarkImage = information.value.brandImageDarkMode;

      if (theme.value === themes.light)
        return getUrl(hasLightImage || hasDarkImage);
      return getUrl(hasDarkImage || hasLightImage);
    });

    onMounted(() => {
      if (!Object.keys(information.value).length) initInformation();
    });

    return {
      theme,
      themes,
      colors,
      information,
      loadingInformation,
      currentImage,
    };
  },
  components: {
    NLayoutHeader,
    NFlex,
    GeneralHeaderInfos,
    NText,
    NSkeleton,
  },
});
</script>
