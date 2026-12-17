<template>
  <div class="ui-blocker fade-in" @click="toggleShowCart(false)"></div>
  <div class="ui-cart slide-in">
    <n-button
      secondary
      round
      type="error"
      @click="toggleShowCart(false)"
      class="ui-close-button"
      aria-label="Fechar carrinho"
    >
      <Icon>
        <Times :size="14" />
      </Icon>
    </n-button>
    <h1 class="ui-cart-title" v-text="dictionary.cartTitle"></h1>
    <GeneralFinalizationList v-if="cart && cart.length" :canEdit="true" />
    <div v-else class="ui-cart-content">
      <div>
        <Icon>
          <Minus size="14" />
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
        <Icon>
          <Bag :size="20" />
        </Icon>
        {{ dictionary.previousStepTitle }}
      </n-button>
    </div>
  </div>
</template>

<script>
import { defineComponent, onMounted, onUnmounted } from 'vue';
import { useCartStore } from '@/stores/cart';
import { storeToRefs } from 'pinia';
import { NButton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { Times, Minus } from '@vicons/fa';
import { Bag } from '@vicons/ionicons5';
import { useDictionaryStore } from '@/stores/dictionary';
import GeneralFinalizationList from './GeneralFinalizationList.vue';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const cartStore = useCartStore();
    const { toggleShowCart } = cartStore;
    const { cart } = storeToRefs(cartStore);

    onMounted(() => {
      document.body.style.overflow = 'hidden';
    });

    onUnmounted(() => {
      document.body.style.overflow = 'auto';
    });

    return {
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
    Minus,
    GeneralFinalizationList,
  },
});
</script>
