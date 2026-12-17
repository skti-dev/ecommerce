<template>
  <div
    ref="itemRef"
    tabindex="0"
    @focus="$emit('focusChange', product.id)"
    @blur="$emit('focusChange', null)"
    @click="handleOpenProductExpanded()"
    @keydown.enter="handleOpenProductExpanded()"
  >
    <n-list-item>
      <template #prefix>
        <n-image
          v-if="product.images && product.images[0]"
          :src="getUrl(product.images[0])"
          :alt="`Visualização referente ao produto: ${product.product_name}`"
          width="32px"
          height="32px"
        />
        <div v-else>
          <Icon :size="60">
            <HideImageOutlined />
          </Icon>
        </div>
      </template>
      {{ product.product_name }}
      <template #suffix>
        <div
          class="ui-card-prices flex-end"
          title=""
          style="white-space: nowrap"
        >
          <p
            v-if="`R$ ${priceDifference}` !== formattedPrice"
            v-text="`R$ ${priceDifference}`"
          ></p>
          <p v-text="formattedPrice"></p>
        </div>
        <p style="white-space: nowrap" v-html="formattedDiscount" title=""></p>
      </template>
    </n-list-item>
  </div>
</template>

<script>
import { defineComponent, onMounted, watch, ref } from 'vue';
import { NListItem, NImage, NP } from 'naive-ui';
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
    NImage,
    Icon,
    HideImageOutlined,
    NP,
  },
});
</script>
