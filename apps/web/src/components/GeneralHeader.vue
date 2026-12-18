<template>
  <GeneralHeaderInfos />
  <n-layout-header
    class="ui-store-header"
    :style="
      theme === themes.light ? `background-color: ${colors.light.primary}` : ''
    "
  >
    <a
      href="#/"
      class="ui-logo-link"
      aria-label="Ir para a tela inicial"
      @click.prevent="backToHomepage"
    >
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
    </a>
    <template v-if="isCurrentRouteValid">
      <GeneralHeaderSearch />
      <ul class="ui-nav-buttons">
        <li>
          <router-link
            to="/login"
            class="ui-icon-button"
            :aria-label="dictionary.loginTitle"
            v-tippy="dictionary.loginTitle"
          >
            <Icon :size="20">
              <UserFilled />
            </Icon>
          </router-link>
        </li>
        <li>
          <router-link
            to="/wishlist"
            class="ui-icon-button"
            :aria-label="dictionary.openWishlist"
            v-tippy="dictionary.openWishlist"
          >
            <Icon :size="18">
              <Heart />
            </Icon>
          </router-link>
        </li>
        <li>
          <button
            type="button"
            class="ui-icon-button"
            :aria-label="cartLabel"
            v-tippy="cartLabel"
            @click="toggleShowCart()"
          >
            <Icon :size="20">
              <ShoppingBasketRound />
            </Icon>
            <span
              v-if="cart.length"
              :key="totalItems"
              class="ui-cart-count"
              v-text="cart.length"
            ></span>
          </button>
        </li>
      </ul>
    </template>
  </n-layout-header>

  <Transition name="bar">
    <div
      v-if="showStickyBar && isCurrentRouteValid"
      class="ui-sticky-bar ui-shadow"
      role="navigation"
      aria-label="Atalhos da loja"
    >
      <button
        type="button"
        class="ui-icon-button ui-sticky-bar__top"
        :aria-label="dictionary.scrollTop"
        @click="scrollTop()"
      >
        <Icon :size="16">
          <ChevronUp />
        </Icon>
        <span v-text="information.brandName || 'Topo'"></span>
      </button>
      <router-link
        to="/wishlist"
        class="ui-icon-button"
        :aria-label="dictionary.openWishlist"
        v-tippy="dictionary.openWishlist"
      >
        <Icon :size="18">
          <Heart />
        </Icon>
      </router-link>
      <button
        type="button"
        class="ui-icon-button"
        :aria-label="cartLabel"
        v-tippy="cartLabel"
        @click="toggleShowCart()"
      >
        <Icon :size="20">
          <ShoppingBasketRound />
        </Icon>
        <span
          v-if="cart.length"
          :key="totalItems"
          class="ui-cart-count"
          v-text="cart.length"
        ></span>
      </button>
    </div>
  </Transition>
  <GeneralCategories
    v-if="rawCategories?.length && isCurrentRouteValid"
    :contentStyle="'margin: 15px 0; padding: 0 15px'"
  />
</template>

<style scoped>
.bar-enter-active,
.bar-leave-active {
  transition:
    transform 180ms ease-out,
    opacity 180ms ease-out;
}

.bar-enter-from,
.bar-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}
</style>

<script>
import { computed, defineComponent, onMounted, onUnmounted, ref } from 'vue';
import { ShoppingBasketRound } from '@vicons/material';
import { UserFilled } from '@vicons/carbon';
import { Heart, ChevronUp } from '@vicons/fa';
import { Icon } from '@vicons/utils';
import { NLayoutHeader, NText, NSkeleton } from 'naive-ui';
import { useThemeStore } from '@/stores/theme';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCartStore } from '@/stores/cart';
import { storeToRefs } from 'pinia';
import GeneralHeaderSearch from './GeneralHeaderSearch.vue';
import GeneralHeaderInfos from './GeneralHeaderInfos.vue';
import { useRouter } from 'vue-router';
import { useInformationStore } from '@/stores/information';
import GeneralCategories from './GeneralCategories.vue';
import { useCategoryStore } from '@/stores/category';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  setup() {
    const router = useRouter();
    const isCurrentRouteValid = computed(() => {
      const invalidRoutes = ['/success', '/rate', '/checkout', '/wishlist'];
      return !invalidRoutes.includes(router.currentRoute.value.path);
    });

    const backToHomepage = () => {
      if (isCurrentRouteValid.value) return router.push('/');
      const isCheckout = router.currentRoute.value.path.includes('/checkout');
      if (!isCheckout) return router.push('/');
      if (window.confirm('Tem certeza que deseja sair do checkout?')) {
        localStorage.removeItem('last_cart');
        router.push('/');
      }
    };

    const themeStore = useThemeStore();
    const { themes, colors } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const categoryStore = useCategoryStore();
    const { rawCategories } = storeToRefs(categoryStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const cartStore = useCartStore();
    const { toggleShowCart } = cartStore;
    const { cart } = storeToRefs(cartStore);

    // Muda a cada alteração de quantidade e reinicia o pulso do contador.
    const totalItems = computed(() =>
      cart.value.reduce((sum, { quantity }) => sum + (quantity || 0), 0)
    );
    const cartLabel = computed(() => {
      const { openCart } = dictionary.value.components.GeneralHeader;
      const { length } = cart.value;
      if (!length) return openCart;
      return `${openCart} (${length} ${length === 1 ? 'item' : 'itens'})`;
    });

    // Só aparece depois que o cabeçalho inteiro saiu da tela.
    const showStickyBar = ref(false);
    const handleScroll = () => {
      showStickyBar.value = window.scrollY > 220;
    };

    const { getUrl } = useFileUpload();

    const informationStore = useInformationStore();
    const { information, loadingInformation } = storeToRefs(informationStore);

    const scrollTop = () => {
      window.scrollTo({
        top: 0,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    };

    const currentImage = computed(() => {
      const hasLightImage = information.value.brandImage;
      const hasDarkImage = information.value.brandImageDarkMode;

      if (theme.value === themes.light)
        return getUrl(hasLightImage || hasDarkImage);
      return getUrl(hasDarkImage || hasLightImage);
    });

    onMounted(() => {
      handleScroll();
      window.addEventListener('scroll', handleScroll, { passive: true });
    });

    onUnmounted(() => window.removeEventListener('scroll', handleScroll));

    return {
      theme,
      themes,
      colors,
      dictionary: dictionary.value.components.GeneralHeader,
      toggleShowCart,
      showStickyBar,
      totalItems,
      cartLabel,
      scrollTop,
      isCurrentRouteValid,
      information,
      loadingInformation,
      rawCategories,
      currentImage,
      cart,
      backToHomepage,
    };
  },
  components: {
    GeneralCategories,
    Icon,
    NLayoutHeader,
    NText,
    ShoppingBasketRound,
    Heart,
    GeneralHeaderSearch,
    ChevronUp,
    GeneralHeaderInfos,
    UserFilled,
    NSkeleton,
  },
});
</script>
