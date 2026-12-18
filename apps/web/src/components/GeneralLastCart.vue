<template>
  <div class="ui-blocker fade-in"></div>
  <div
    ref="drawerRef"
    class="ui-cart ui-drawer slide-in"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    :aria-label="dictionary.title"
  >
    <h2 class="ui-cart-title" v-text="dictionary.title"></h2>
    <div class="ui-cart-content flex-start">
      <GeneralSmallProduct :items="lastCart" />
    </div>
    <div class="ui-buttons-end">
      <n-button
        strong
        secondary
        type="error"
        size="large"
        :aria-label="`${dictionary.buttonNo}`"
        @click="handleLastCartExit(true)"
      >
        {{ dictionary.buttonNo }}
      </n-button>
      <n-button
        strong
        primary
        type="success"
        size="large"
        :aria-label="`${dictionary.buttonYes}`"
        @click="handleLastCartConfirm()"
      >
        {{ dictionary.buttonYes }}
      </n-button>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { NButton } from 'naive-ui';
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCartStore } from '@/stores/cart';
import { useDrawer } from '@/composables/useDrawer';
import GeneralSmallProduct from './GeneralSmallProduct.vue';

export default defineComponent({
  setup() {
    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const cartStore = useCartStore();
    const { handleLastCartConfirm, handleLastCartExit } = cartStore;
    const { lastCart } = storeToRefs(cartStore);

    const { drawerRef } = useDrawer();

    return {
      drawerRef,
      themes,
      theme,
      dictionary: dictionary.value.components.GeneralLastCart,
      handleLastCartConfirm,
      handleLastCartExit,
      lastCart,
    };
  },
  components: {
    NButton,
    GeneralSmallProduct,
  },
});
</script>
