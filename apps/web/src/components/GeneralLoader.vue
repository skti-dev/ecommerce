<template>
  <div
    :class="`ui-blocker ${theme === themes.light ? 'light-loader' : 'dark-loader'}`"
  >
    <Icon :size="40" :class="'ui-loader'">
      <Dragon />
    </Icon>
    <Transition name="fade">
      <n-flex vertical class="ui-floating-button" v-if="showRetryButton">
        <n-button
          @click="retry()"
          type="error"
          secondary
          aria-label="Tentar novamente"
        >
          <template #icon>
            <Icon>
              <ServerDns />
            </Icon>
          </template>
          Tentar novamente
        </n-button>
        <n-flex vertical :size="[0, 0]" align="center">
          <n-p style="margin: 0">Recomenda-se tentar de novo.</n-p>
          <n-p style="margin: 0">O carregamento está demorando mais que o normal.</n-p>
        </n-flex>
      </n-flex>
    </Transition>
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
import { defineComponent, ref, onMounted } from 'vue';
import { Dragon } from '@vicons/fa';
import { Icon } from '@vicons/utils';
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { NButton, NFlex, NP } from 'naive-ui';
import { ServerDns } from '@vicons/carbon';

export default defineComponent({
  setup() {
    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);


    const showRetryButton = ref(false);

    onMounted(() => {
      setTimeout(() => {
        showRetryButton.value = true;
      }, 5000);
    });

    const retry = () => {
      window.location.reload();
    };

    return {
      themes,
      theme,
      showRetryButton,
      retry,
    };
  },
  components: {
    Dragon,
    Icon,
    NButton,
    ServerDns,
    NFlex,
    NP,
  },
});
</script>
