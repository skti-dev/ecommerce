<template>
  <n-layout-header
    class="admin-header"
    bordered
    :style="
      theme === themes.light ? `background-color: ${colors.light.primary}` : ''
    "
  >
    <router-link to="/admin/brand-config">
      <div class="ui-logo">
        <n-skeleton v-if="loadingInformation" width="100px" height="30px" />
        <n-text
          v-else-if="!information.brandImage && !information.brandImageDarkMode"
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

    <n-flex align="center">
      <GeneralToggleTheme />
      <n-button
        round
        tertiary
        type="error"
        aria-label="Fazer logout"
        v-tippy="'Fazer logout'"
        @click="handleLogoutClick()"
      >
        <Icon :size="20">
          <LogOutOutline />
        </Icon>
      </n-button>
    </n-flex>
  </n-layout-header>

  <Transition name="pulse">
    <div v-if="showFloatingButtons" class="ui-header-floating-buttons">
      <n-button
        primary
        round
        size="small"
        color="#CCC"
        @click="scrollTop()"
        v-tippy="dictionary.scrollTop"
        :aria-label="`${dictionary.scrollTop}`"
      >
        <template #icon>
          <Icon :size="20">
            <ChevronUp />
          </Icon>
        </template>
      </n-button>
    </div>
  </Transition>
</template>

<style scoped>
.admin-header {
  flex-wrap: nowrap;
  gap: 16px;
  min-height: 64px;
  padding: 10px max(32px, calc((100% - 1440px) / 2 + 32px));
}

.admin-header .ui-logo-img {
  display: flex;
  margin: 0;
}

.admin-header .ui-logo-img img {
  width: auto;
  max-width: 120px;
  height: 44px;
  object-fit: contain;
}

.admin-header .ui-logo .n-text {
  transform: none;
}

@media (max-width: 767px) {
  .admin-header {
    padding: 10px 16px;
  }
}

.pulse-enter-active {
  transition: all 150ms ease-out;
}

.pulse-enter-from {
  transform: scale(0.75);
}

.pulse-leave-to {
  transform: scale(1);
}
</style>

<script>
import { defineComponent, onMounted, ref, nextTick, computed } from 'vue';
import { ChevronUp } from '@vicons/fa';
import { LogOutOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import { NLayoutHeader, NText, NButton, NFlex, NSkeleton } from 'naive-ui';
import { useThemeStore } from '@/stores/theme';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import GeneralToggleTheme from './GeneralToggleTheme.vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { useInformationStore } from '@/stores/information';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  setup() {
    const router = useRouter();

    const themeStore = useThemeStore();
    const { toggleTheme, themes, colors } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const showFloatingButtons = ref(false);
    const toggleShowFloatingButtons = () => {
      showFloatingButtons.value = !showFloatingButtons.value;
    };

    const userStore = useUserStore();
    const { handleLogout } = userStore;

    const { getUrl } = useFileUpload();

    const informationStore = useInformationStore();
    const { information, loadingInformation } = storeToRefs(informationStore);

    const scrollTop = () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    };

    const handleLogoutClick = () => {
      handleLogout();
      nextTick(() => router.push('/login'));
    };

    const currentImage = computed(() => {
      const hasLightImage = information.value.brandImage;
      const hasDarkImage = information.value.brandImageDarkMode;

      if (theme.value === themes.light)
        return getUrl(hasLightImage || hasDarkImage);
      return getUrl(hasDarkImage || hasLightImage);
    });

    onMounted(() => {
      window.addEventListener('scroll', () => {
        const currentY = window.scrollY;
        if (currentY > 99) {
          if (!showFloatingButtons.value) toggleShowFloatingButtons();
          return;
        }

        if (showFloatingButtons.value) toggleShowFloatingButtons();
      });
    });

    return {
      showFloatingButtons,
      toggleTheme,
      theme,
      themes,
      colors,
      dictionary: dictionary.value.components.GeneralHeader,
      scrollTop,
      handleLogoutClick,
      information,
      loadingInformation,
      currentImage,
    };
  },
  components: {
    GeneralToggleTheme,
    NFlex,
    Icon,
    NSkeleton,
    NLayoutHeader,
    NText,
    ChevronUp,
    NButton,
    LogOutOutline,
  },
});
</script>
