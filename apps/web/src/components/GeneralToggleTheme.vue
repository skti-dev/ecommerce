<template>
  <button
    type="button"
    class="ui-icon-button"
    v-tippy="themeTitle"
    :aria-label="themeTitle"
    @click="toggleTheme()"
  >
    <Icon :size="20">
      <DarkModeFilled v-if="theme === themes.light" />
      <WbSunnyFilled v-else />
    </Icon>
  </button>
</template>

<script>
import { defineComponent } from 'vue';
import { DarkModeFilled, WbSunnyFilled } from '@vicons/material';
import { Icon } from '@vicons/utils';
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';

export default defineComponent({
  components: { DarkModeFilled, WbSunnyFilled, Icon },
  setup() {
    const themeStore = useThemeStore();
    const { themes, toggleTheme } = themeStore;
    const { theme, themeTitle } = storeToRefs(themeStore);

    return { themeTitle, theme, themes, toggleTheme };
  },
});
</script>
