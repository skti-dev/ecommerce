<template>
  <div class="ui-search">
    <n-input
      v-model:value="query"
      type="text"
      size="large"
      :placeholder="dictionary.searchPlaceholder"
      @focus="handleFocus()"
      tabindex="0"
      :clearable="true"
    />
    <n-flex
      v-if="isRequestOngoing"
      vertical
      class="ui-general-search-list"
      style="background-color: var(--n-color); padding: 1rem"
    >
      <n-skeleton height="100px" />
      <n-skeleton height="100px" />
      <n-skeleton height="100px" />
    </n-flex>
    <GeneralSearchList
      v-else-if="productsFromQuery.length"
      :products="productsFromQuery"
      @closeDropdown="closeDropdown"
    />
  </div>
</template>

<script>
import { defineComponent, ref, watch } from 'vue';
import { NInput, NFlex, NSkeleton } from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useCategoryStore } from '@/stores/category';
import { useProductStore } from '@/stores/product';
import GeneralSearchList from './GeneralSearchList.vue';
import { debounce } from 'lodash';

export default defineComponent({
  setup() {
    const categoryStore = useCategoryStore();
    const { rawCategories } = storeToRefs(categoryStore);

    const productStore = useProductStore();
    const { searchProduct } = productStore;
    const { isRequestOngoing } = storeToRefs(productStore);

    const productsFromQuery = ref([]);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const query = ref('');

    const searchProducts = async (query) => {
      try {
        query = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        query = query.toLowerCase();

        const products = await searchProduct(query);
        productsFromQuery.value = products || [];
      } catch (error) {
        console.error('Error searching products: ', error);
      }
    };

    const debouncedSearchProducts = debounce(searchProducts, 300);

    const closeDropdown = () => {
      productsFromQuery.value = [];
    };

    const handleFocus = async () => {
      if (query.value.length >= 2 && !productsFromQuery.value.length)
        await debouncedSearchProducts(query.value);
    };

    watch(query, async (newQuery) => {
      if (newQuery.length < 2) {
        if (productsFromQuery.value.length) productsFromQuery.value = [];
        return;
      }
      return await debouncedSearchProducts(newQuery);
    });

    return {
      rawCategories,
      query,
      dictionary: dictionary.value.components.GeneralHeaderSearch,
      isRequestOngoing,
      productsFromQuery,
      closeDropdown,
      handleFocus,
    };
  },
  components: {
    NInput,
    GeneralSearchList,
    NFlex,
    NSkeleton,
  },
});
</script>
