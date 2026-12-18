<template>
  <div class="ui-item-quantity" v-if="canEdit">
    <n-button
      strong
      round
      v-tippy="
        `${dictionary.removeItemBefore} ${
          quantity === 1
            ? dictionary.removeItemAfter_1
            : dictionary.removeItemAfter_2
        }`
      "
      :aria-label="`${dictionary.removeItemBefore} ${
        quantity === 1
          ? dictionary.removeItemAfter_1
          : dictionary.removeItemAfter_2
      }`"
      @click="subQuantity()"
    >
      <template #icon>
        <Icon :size="12">
          <Minus />
        </Icon>
      </template>
    </n-button>
    <input
      type="number"
      min="0"
      inputmode="numeric"
      :aria-label="`Quantidade de ${title}`"
      ref="input"
      :value="quantity"
      v-on:keyup.enter="debouncedHandleQuantityInput"
      @blur="debouncedHandleQuantityInput"
    />
    <n-button
      strong
      round
      v-tippy="dictionary.addItem"
      @click="addQuantity()"
      :aria-label="`${dictionary.addItem}`"
    >
      <template #icon>
        <Icon :size="12">
          <Plus />
        </Icon>
      </template>
    </n-button>
  </div>
</template>

<style scoped>
input {
  box-sizing: border-box;
  width: 48px;
  height: 34px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 18px;
  background-color: transparent;
  color: inherit;
  font-family: inherit;
  font-size: 14px;
  text-align: center;
  appearance: textfield;
}

input::-webkit-inner-spin-button,
input::-webkit-outer-spin-button {
  margin: 0;
  appearance: none;
}
</style>

<script>
import { defineComponent, onMounted, ref, watch } from 'vue';
import { NButton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { Minus, Plus, TrashAlt } from '@vicons/fa';
import { useCartStore } from '@/stores/cart';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import debounce from 'lodash/debounce';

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
    callback: Function,
    sumOnInit: Boolean,
    defaultQuantity: Number,
    canEdit: Boolean,
    cst: String,
    ncmsh: String,
    dimensions: Object,
  },
  setup(props) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.GeneralItemQuantity;

    const cartStore = useCartStore();
    const { addToCart, removeFromCart } = cartStore;

    const input = ref(null);

    const quantity = ref(props.defaultQuantity || 0);
    watch(
      () => props.defaultQuantity,
      (value) => (quantity.value = value || 0)
    );

    const addQuantity = (newQuantity) => {
      if (!newQuantity) quantity.value += 1;
      else quantity.value = newQuantity;

      addToCart({
        id: props.id,
        title: props.title,
        quantity: quantity.value,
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
    };

    const subQuantity = (newQuantity) => {
      if (!newQuantity) quantity.value -= 1;
      else quantity.value = newQuantity;

      removeFromCart({
        id: props.id,
        quantity: quantity.value,
      });
      if (props.callback && quantity.value === 0) props.callback();
    };

    const handleQuantityInput = (event) => {
      let newQuantity = parseInt(event.target.value, 10);
      if (isNaN(newQuantity)) {
        event.target.value = quantity.value;
        return;
      }
      if (newQuantity < 0) newQuantity = 0;
      quantity.value = newQuantity;
      newQuantity > 0 ? addQuantity(newQuantity) : subQuantity(newQuantity);
    };

    const debouncedHandleQuantityInput = debounce(handleQuantityInput, 300);

    onMounted(() => {
      if (!props.sumOnInit) return;
      addQuantity();
    });

    return {
      input,
      debouncedHandleQuantityInput,
      quantity,
      addQuantity,
      subQuantity,
      dictionary: currentDictionary,
    };
  },
  components: {
    NButton,
    Minus,
    Plus,
    Icon,
    TrashAlt,
  },
});
</script>
