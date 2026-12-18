<template>
  <div :class="customClass || ''">
    <n-button
      strong
      secondary
      type="info"
      v-tippy="dictionary.addToCart"
      @click="addProduct()"
      :id="`${lsProductPrefix}${id}`"
      :aria-label="`${dictionary.addToCart}`"
      :class="{ 'is-popping': isPopping }"
    >
      <Icon :size="16">
        <ShoppingBasketRound />
      </Icon>
      <span
        v-if="fullLabelButton"
        class="ui-label-button"
        v-text="dictionary.addToCart"
      ></span>
    </n-button>
    <n-button
      strong
      secondary
      type="success"
      v-tippy="dictionary.nextStep"
      @click="addProduct(true)"
      :aria-label="`${dictionary.nextStep}`"
    >
      <Icon :size="16">
        <BagCheckOutline />
      </Icon>
      <span
        v-if="fullLabelButton"
        class="ui-label-button"
        v-text="dictionary.nextStep"
      ></span>
    </n-button>
  </div>
</template>

<script>
import { computed, defineComponent } from 'vue';
import { NButton } from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { Icon } from '@vicons/utils';
import { BagCheckOutline } from '@vicons/ionicons5';
import { ShoppingBasketRound } from '@vicons/material';
import { storeToRefs } from 'pinia';
import { useCartStore } from '@/stores/cart';
import { toast } from 'vue3-toastify';
import { useProductStore } from '@/stores/product';
import { useRouter } from 'vue-router';
import { usePop } from '@/composables/usePop';

export default defineComponent({
  props: {
    id: [Number, String],
    title: String,
    image: String,
    priceDifference: String,
    formattedPrice: String,
    price: Number,
    discount_percentage: Number,
    description: String,
    customClass: String,
    callback: Function,
    fullLabelButton: Boolean,
    cst: String,
    ncmsh: String,
    dimensions: Object,
  },
  setup(props) {
    const router = useRouter();
    const dictionaryStore = useDictionaryStore();
    const { lsProductPrefix } = dictionaryStore;
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.GeneralProduct;

    const cartStore = useCartStore();
    const { addToCart, toggleShowCart, cartLsKey } = cartStore;
    const { cart, showCart } = storeToRefs(cartStore);

    const productStore = useProductStore();
    const { toggleShowProductExpanded } = productStore;
    const { expandedProduct, showProductExpanded } = storeToRefs(productStore);

    const quantity = computed(() => {
      const item = cart.value.find(({ id }) => id === props.id);
      if (item) return item.quantity || 0;
      return 0;
    });

    const { isPopping, pop } = usePop();

    const addProduct = (sendToCheckout) => {
      if (!sendToCheckout) pop();

      const handleSendToCheckout = (ignoreTimeout) => {
        if (showCart.value) toggleShowCart(false);
        if (showProductExpanded.value) toggleShowProductExpanded(false);
        if (router.currentRoute.value.path !== '/checkout') {
          setTimeout(
            () => {
              if (!localStorage.getItem(cartLsKey)) {
                localStorage.setItem(cartLsKey, JSON.stringify(cart.value));
              }
              router.push('/checkout');
            },
            ignoreTimeout ? 0 : 750
          );
        }
      };

      const exists = cart.value.find(({ id }) => id === props.id);
      if (exists) {
        if (sendToCheckout) {
          handleSendToCheckout(true);
          return;
        }
        toggleShowCart(true);
        return;
      }

      addToCart({
        id: props.id,
        title: props.title,
        quantity: quantity.value + 1,
        image: props.image,
        priceDifference: props.priceDifference,
        formattedPrice: props.formattedPrice,
        price: props.price,
        discount_percentage: props.discount_percentage,
        description: props.description,
        cst: props.cst,
        ncmsh: props.ncmsh,
        dimensions: props.dimensions,
      });

      toggleShowCart(true);

      if (expandedProduct.value.id === props.id) {
        expandedProduct.quantity = props.quantity;
      }

      toast.success(
        `${currentDictionary.addItemSuccess} ${currentDictionary.start}${props.title}${currentDictionary.end}`,
        {
          autoClose: 1000,
          pauseOnHover: false,
          closeOnClick: true,
        }
      );

      if (props.callback) props.callback();
      if (sendToCheckout) {
        handleSendToCheckout();
        return;
      }
    };

    return {
      dictionary: currentDictionary,
      lsProductPrefix,
      addProduct,
      isPopping,
    };
  },
  components: {
    NButton,
    Icon,
    BagCheckOutline,
    ShoppingBasketRound,
  },
});
</script>
