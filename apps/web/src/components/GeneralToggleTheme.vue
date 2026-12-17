<template>
  <Icon
    :size="20"
    @click="toggleTheme()"
    class="ui-link-icon"
    v-tippy="themeTitle"
  >
    <DarkModeFilled v-if="theme === themes.light" />
    <WbSunnyFilled v-else />
  </Icon>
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
