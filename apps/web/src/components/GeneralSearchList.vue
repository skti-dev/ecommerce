<template>
  <n-layout-content
    class="ui-general-search-list"
    v-click-away="closeDropdown"
    :native-scrollbar="false"
  >
    <n-list>
      <GeneralSearchListItem
        v-for="(product, index) in products"
        :key="product.id"
        :product="product"
        :focused="focusedIndex === index"
        @select="handleOpenProductExpanded"
        @closeDropdown="closeDropdown"
      />
    </n-list>
  </n-layout-content>
</template>

<script>
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import { NList, NLayoutContent } from 'naive-ui';
import GeneralSearchListItem from './GeneralSearchListItem.vue';
import { useProductStore } from '@/stores/product';
import { usePrice } from '@/composables/usePrice';

export default defineComponent({
  props: {
    products: {
      type: Array,
      required: true,
    },
  },
  emits: ['closeDropdown'],
  setup(props, { emit }) {
    const focusedIndex = ref(-1);

    const closeDropdown = () => {
      emit('closeDropdown');
    };

    const productStore = useProductStore();
    const { toggleShowProductExpanded } = productStore;

    const handleOpenProductExpanded = (product) => {
      const { formattedPrice, formattedDiscount, priceDifference } = usePrice(
        product.price,
        product.discount_percentage
      );

      toggleShowProductExpanded(true, {
        images: product.images || product.allImages,
        isWishlist: product.isWishlist,
        formattedDiscount,
        formattedPrice,
        priceDifference,
        id: product.id,
        title: product.product_name || product.title,
        price: product.price,
        discount_percentage: product.discount_percentage,
        description: product.description,
        rating: product.rating,
        qtdRatings: product.qtdRatings,
        cst: product.cst,
        ncmsh: product.ncmsh,
        dimensions: product.dimensions,
        product_category: product.product_category,
      });
    };

    const handleKeyDown = (event) => {
      const { products } = props;
      const itemsCount = products.length;
      if (event.key === 'Escape') return closeDropdown();
      if (event.key === 'ArrowDown') {
        focusedIndex.value = (focusedIndex.value + 1) % itemsCount;
        event.preventDefault();
      } else if (event.key === 'ArrowUp') {
        focusedIndex.value = (focusedIndex.value - 1 + itemsCount) % itemsCount;
        event.preventDefault();
      } else if (event.key === 'Enter' && focusedIndex.value !== -1) {
        handleOpenProductExpanded(
          products.find((_, index) => index === focusedIndex.value)
        );
        closeDropdown();
      }
    };

    onMounted(() => {
      document.addEventListener('keydown', handleKeyDown);
    });

    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeyDown);
    });

    return {
      closeDropdown,
      focusedIndex,
      handleOpenProductExpanded,
    };
  },
  components: {
    NList,
    NLayoutContent,
    GeneralSearchListItem,
  },
});
</script>
