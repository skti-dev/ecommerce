<template>
  <div class="ui-search">
    <n-input
      v-model:value="query"
      type="text"
      size="large"
      :placeholder="dictionary.searchPlaceholder"
      :input-props="{ 'aria-label': dictionary.searchPlaceholder }"
      @focus="handleFocus()"
      @keydown.esc="closeDropdown()"
      :clearable="true"
    >
      <template #prefix>
        <Icon :size="20">
          <SearchRound />
        </Icon>
      </template>
    </n-input>
    <n-flex
      v-if="isSearching"
      vertical
      class="ui-general-search-list ui-general-search-list--status"
    >
      <n-skeleton height="56px" />
      <n-skeleton height="56px" />
      <n-skeleton height="56px" />
    </n-flex>
    <GeneralSearchList
      v-else-if="productsFromQuery.length"
      :products="productsFromQuery"
      @closeDropdown="closeDropdown"
    />
    <p
      v-else-if="isEmpty"
      class="ui-general-search-list ui-general-search-list--status"
      role="status"
      v-click-away="closeDropdown"
    >
      Nenhum produto encontrado.
    </p>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from 'vue';
import { NInput, NFlex, NSkeleton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { SearchRound } from '@vicons/material';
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

    const productsFromQuery = ref([]);
    const isSearching = ref(false);
    const isEmpty = ref(false);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const query = ref('');

    const searchProducts = async (text) => {
      isEmpty.value = false;
      isSearching.value = true;

      try {
        const normalized = text
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();

        const products = await searchProduct(normalized);
        // O texto mudou enquanto a busca rodava: este resultado já não vale.
        if (text !== query.value) return;
        productsFromQuery.value = products || [];
        isEmpty.value = !productsFromQuery.value.length;
      } catch (error) {
        console.error('Error searching products: ', error);
      } finally {
        if (text === query.value || query.value.length < 2)
          isSearching.value = false;
      }
    };

    const debouncedSearchProducts = debounce(searchProducts, 300);

    const closeDropdown = () => {
      productsFromQuery.value = [];
      isEmpty.value = false;
    };

    const handleFocus = async () => {
      if (query.value.length >= 2 && !productsFromQuery.value.length)
        await debouncedSearchProducts(query.value);
    };

    watch(query, async (newQuery) => {
      if (newQuery.length < 2) {
        debouncedSearchProducts.cancel();
        closeDropdown();
        return;
      }
      return await debouncedSearchProducts(newQuery);
    });

    return {
      rawCategories,
      query,
      dictionary: dictionary.value.components.GeneralHeaderSearch,
      isSearching,
      isEmpty,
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
    Icon,
    SearchRound,
  },
});
</script>
