<template>
  <GeneralHeaderInfos />
  <n-layout-header
    :style="
      theme === themes.light ? `background-color: ${colors.light.primary}` : ''
    "
  >
    <div @click="backToHomepage" aria-label="Link para ir até a tela inicial">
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
    </div>
    <template v-if="isCurrentRouteValid">
      <GeneralHeaderSearch />
      <ul class="ui-nav-buttons">
        <li class="ui-link" v-tippy="dictionary.loginTitle">
          <router-link to="/login" aria-label="Fazer login">
            <Icon :size="20" class="ui-link-icon">
              <UserFilled />
            </Icon>
          </router-link>
        </li>
        <TransitionGroup name="pulse">
          <li
            v-if="!showFloatingButtons"
            class="ui-link"
            v-tippy="dictionary.openCart"
            @click="toggleShowCart()"
            key="h-cart"
          >
            <Icon :size="20">
              <ShoppingBasketRound />
            </Icon>
            <span
              class="ui-cart-length"
              v-if="cart.length"
              v-text="cart.length"
              v-tippy="`${cart.length} itens no carrinho`"
            ></span>
          </li>
          <li
            v-if="!showFloatingButtons"
            class="ui-link"
            v-tippy="dictionary.openWishlist"
            key="h-wishlist"
          >
            <router-link to="/wishlist" aria-label="Ir para lista de desejos">
              <Icon :size="18">
                <Heart />
              </Icon>
            </router-link>
          </li>
        </TransitionGroup>
      </ul>
    </template>
  </n-layout-header>

  <Transition name="pulse">
    <div
      v-if="showFloatingButtons && isCurrentRouteValid"
      class="ui-header-floating-buttons"
    >
      <n-button
        primary
        round
        size="small"
        @click="toggleShowCart()"
        type="info"
        v-tippy="dictionary.openCart"
        placement="left"
        :aria-label="`${dictionary.openCart}`"
      >
        <span
          v-if="cart.length"
          class="ui-cart-length-2"
          v-text="cart.length"
          v-tippy="`${cart.length} itens no carrinho`"
        ></span>
        <template #icon>
          <Icon :size="20" :style="cart.length ? 'margin-left: 5px' : ''">
            <ShoppingBasketRound />
          </Icon>
        </template>
      </n-button>
      <router-link to="/wishlist" aria-label="Ir para lista de desejos">
        <n-button
          primary
          round
          type="error"
          size="small"
          v-tippy="dictionary.openWishlist"
          :aria-label="`${dictionary.openWishlist}`"
        >
          <template #icon>
            <Icon :size="17">
              <Heart />
            </Icon>
          </template>
        </n-button>
      </router-link>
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
  <GeneralCategories
    v-if="rawCategories?.length && isCurrentRouteValid"
    :contentStyle="'margin: 20px 0; padding: 0 20px'"
  />
</template>

<style scoped>
.slide-fade-enter-active {
  transition: all 150ms ease-out;
}

.slide-fade-leave-active {
  transition: all 300ms cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-2px);
  opacity: 0;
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
import { computed, defineComponent, onMounted, ref } from 'vue';
import { ShoppingBasketRound } from '@vicons/material';
import { UserFilled } from '@vicons/carbon';
import { Heart, ChevronUp } from '@vicons/fa';
import { Icon } from '@vicons/utils';
import { NLayoutHeader, NText, NButton, NFlex, NH3, NSkeleton } from 'naive-ui';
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

    const showFloatingButtons = ref(false);
    const toggleShowFloatingButtons = () => {
      showFloatingButtons.value = !showFloatingButtons.value;
    };

    const { getUrl } = useFileUpload();

    const informationStore = useInformationStore();
    const { information, loadingInformation } = storeToRefs(informationStore);

    const scrollTop = () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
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
      theme,
      themes,
      colors,
      dictionary: dictionary.value.components.GeneralHeader,
      toggleShowCart,
      showFloatingButtons,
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
    NH3,
    NFlex,
    Icon,
    NLayoutHeader,
    NText,
    ShoppingBasketRound,
    Heart,
    GeneralHeaderSearch,
    ChevronUp,
    NButton,
    GeneralHeaderInfos,
    UserFilled,
    NSkeleton,
  },
});
</script>
