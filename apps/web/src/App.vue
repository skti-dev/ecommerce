<template>
  <n-config-provider
    :theme="theme === themes.light ? customLightTheme : customDarkTheme"
  >
    <n-global-style />
    <n-layout>
      <DemoBar />
      <AdminHeader v-if="$route.path.includes('/admin')" />
      <LoginHeader v-else-if="isLoginHeaderVisible" />
      <GeneralHeader v-else />
      <template v-if="showDefaultComponents">
        <GeneralCart v-if="showCart" />
        <GeneralProductExpanded v-if="showProductExpanded" />
        <GeneralLastCart v-if="showLastCart" />
      </template>
      <Transition name="fade">
        <GeneralLoader v-show="isLoading" />
      </Transition>
      <n-layout-content>
        <n-message-provider>
          <router-view></router-view>
        </n-message-provider>
      </n-layout-content>
    </n-layout>
  </n-config-provider>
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
import { defineComponent, computed, watch, ref } from 'vue';
import {
  NConfigProvider,
  NGlobalStyle,
  NLayout,
  NLayoutContent,
  NMessageProvider,
} from 'naive-ui';
import GeneralHeader from './components/GeneralHeader.vue';
import GeneralCart from './components/GeneralCart.vue';
import GeneralProductExpanded from './components/GeneralProductExpanded.vue';
import GeneralLastCart from './components/GeneralLastCart.vue';
import GeneralLoader from './components/GeneralLoader.vue';
import LoginHeader from './components/LoginHeader.vue';
import AdminHeader from './components/AdminHeader.vue';
import DemoBar from './components/DemoBar.vue';
import { useThemeStore } from './stores/theme';
import { useCartStore } from './stores/cart';
import { storeToRefs } from 'pinia';
import { useProductStore } from './stores/product';
import { useLoadingStore } from './stores/loading';
import { useRoute } from 'vue-router';

export default defineComponent({
  setup() {
    const route = useRoute();
    const showDefaultComponents = ref(true);
    const showLoginHeader = ref(false);

    const themeStore = useThemeStore();
    const { themes, customLightTheme, customDarkTheme } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const cartStore = useCartStore();
    const { showCart, showLastCart } = storeToRefs(cartStore);

    const productStore = useProductStore();
    const { showProductExpanded } = storeToRefs(productStore);

    const loadingStore = useLoadingStore();
    const { isLoading } = storeToRefs(loadingStore);

    const isLoginHeaderVisible = computed(() => {
      if (showLoginHeader.value) return true;
      return route.path.includes('/rate') || route.path.includes('/success');
    });

    watch(route, () => {
      const hiddenValues = ['/login', '/admin'];
      showDefaultComponents.value = !hiddenValues.includes(route.path);
      showLoginHeader.value = route.path === '/login';
    });

    return {
      theme,
      themes,
      customLightTheme,
      customDarkTheme,
      showCart,
      showLastCart,
      showProductExpanded,
      isLoading,
      showDefaultComponents,
      showLoginHeader,
      isLoginHeaderVisible,
    };
  },
  components: {
    DemoBar,
    AdminHeader,
    NConfigProvider,
    NGlobalStyle,
    GeneralHeader,
    NLayout,
    NLayoutContent,
    GeneralCart,
    GeneralProductExpanded,
    GeneralLastCart,
    GeneralLoader,
    NMessageProvider,
    LoginHeader,
  },
});
</script>
