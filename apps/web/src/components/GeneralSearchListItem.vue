<template>
  <div
    ref="itemRef"
    tabindex="0"
    role="button"
    @focus="$emit('focusChange', product.id)"
    @blur="$emit('focusChange', null)"
    @click="handleOpenProductExpanded()"
    @keydown.enter="handleOpenProductExpanded()"
  >
    <n-list-item>
      <template #prefix>
        <img
          v-if="product.images && product.images[0]"
          class="ui-search-image"
          :src="getUrl(product.images[0])"
          alt=""
        />
        <span v-else class="ui-search-image">
          <Icon :size="32">
            <HideImageOutlined />
          </Icon>
        </span>
      </template>
      <p class="ui-search-name">{{ product.product_name }}</p>
      <div class="ui-card-prices">
        <p
          v-if="`R$ ${priceDifference}` !== formattedPrice"
          v-text="`R$ ${priceDifference}`"
        ></p>
        <p v-text="formattedPrice"></p>
      </div>
    </n-list-item>
  </div>
</template>

<script>
import { defineComponent, onMounted, watch, ref } from 'vue';
import { NListItem } from 'naive-ui';
import { HideImageOutlined } from '@vicons/material';
import { Icon } from '@vicons/utils';
import { usePrice } from '@/composables/usePrice';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  props: {
    product: {
      type: Object,
      required: true,
    },
    focused: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['closeDropdown', 'focusChange', 'select'],
  setup(props, { emit }) {
    const { product } = props;

    const { getUrl } = useFileUpload();

    const {
      formattedPrice,
      discountedPrice,
      formattedDiscount,
      priceDifference,
    } = usePrice(product.price, product.discount_percentage);

    const itemRef = ref(null);

    const focusItem = () => {
      if (itemRef.value) itemRef.value.focus();
    };

    const handleOpenProductExpanded = () => {
      emit('select', product);
      emit('closeDropdown');
    };

    onMounted(() => {
      if (props.focused) {
        focusItem();
      }
    });

    watch(
      () => props.focused,
      (focused) => {
        if (focused) focusItem();
      }
    );

    return {
      getUrl,
      handleOpenProductExpanded,
      formattedPrice,
      discountedPrice,
      formattedDiscount,
      priceDifference,
      itemRef,
    };
  },
  components: {
    NListItem,
    Icon,
    HideImageOutlined,
  },
});
</script>
