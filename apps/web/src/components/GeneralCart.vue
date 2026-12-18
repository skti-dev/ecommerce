<template>
  <div class="ui-blocker fade-in" @click="toggleShowCart(false)"></div>
  <div
    ref="drawerRef"
    class="ui-cart ui-drawer slide-in"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    :aria-label="dictionary.cartTitle"
  >
    <n-button
      secondary
      round
      type="error"
      @click="toggleShowCart(false)"
      class="ui-close-button"
      aria-label="Fechar carrinho"
    >
      <template #icon>
        <Icon :size="14">
          <Times />
        </Icon>
      </template>
    </n-button>
    <h1 class="ui-cart-title">
      {{ dictionary.cartTitle }}
      <span
        v-if="cart.length"
        :key="totalItems"
        class="ui-cart-count ui-cart-count--title"
        :aria-label="`${cart.length} ${cart.length === 1 ? 'item' : 'itens'}`"
        v-text="cart.length"
      ></span>
    </h1>
    <GeneralFinalizationList v-if="cart && cart.length" :canEdit="true" />
    <div v-else class="ui-cart-content">
      <div class="ui-empty">
        <Icon :size="48">
          <ShoppingBasketRound />
        </Icon>
        <p v-text="dictionary.cartEmpty"></p>
      </div>

      <n-button
        class="ui-cart-bottom-button"
        type="success"
        :aria-label="`${dictionary.previousStepTitle}`"
        strong
        @click="toggleShowCart(false)"
      >
        <Icon :size="20">
          <Bag />
        </Icon>
        {{ dictionary.previousStepTitle }}
      </n-button>
    </div>
  </div>
</template>

<script>
import { computed, defineComponent } from 'vue';
import { useCartStore } from '@/stores/cart';
import { storeToRefs } from 'pinia';
import { NButton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { Times } from '@vicons/fa';
import { ShoppingBasketRound } from '@vicons/material';
import { Bag } from '@vicons/ionicons5';
import { useDictionaryStore } from '@/stores/dictionary';
import { useDrawer } from '@/composables/useDrawer';
import GeneralFinalizationList from './GeneralFinalizationList.vue';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const cartStore = useCartStore();
    const { toggleShowCart } = cartStore;
    const { cart } = storeToRefs(cartStore);

    const { drawerRef } = useDrawer(() => toggleShowCart(false));

    // Muda a cada alteração de quantidade e reinicia o pulso do contador.
    const totalItems = computed(() =>
      cart.value.reduce((sum, { quantity }) => sum + (quantity || 0), 0)
    );

    return {
      drawerRef,
      totalItems,
      cart,
      toggleShowCart,
      dictionary: dictionary.value.components.GeneralCart,
    };
  },
  components: {
    NButton,
    Icon,
    Times,
    Bag,
    ShoppingBasketRound,
    GeneralFinalizationList,
  },
});
</script>
