<template>
  <n-data-table
    ref="table"
    :columns="columns"
    :data="data"
    :pagination="pagination"
    class="ui-shadow"
  ></n-data-table>
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { NDataTable, NButton } from 'naive-ui';
import { useProductStore } from '@/stores/product';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup(_, { emit }) {
    const productStore = useProductStore();
    const { rawProducts } = storeToRefs(productStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminProducts;

    const pagination = {
      pageSize: 5,
    };

    const columns = [
      {
        title: currentDictionary.thId,
        key: 'id',
      },
      {
        title: currentDictionary.thProductName,
        key: 'product_name',
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
      {
        title: currentDictionary.thProductCategory,
        key: 'category_display',
        sorter: 'default',
      },
      {
        title: currentDictionary.thPrice,
        key: 'price_display',
        sorter: (row1, row2) => row1.price - row2.price,
      },
      {
        title: 'Estoque (Medida)',
        key: 'stock_display',
        sorter: (row1, row2) => row1.stock - row2.stock,
      },
      {
        title: currentDictionary.thIsActive,
        key: 'is_active_display',
        sorter: 'default',
      },
      {
        title: currentDictionary.thDiscountPercentage,
        key: 'discount_percentage',
        sorter: (row1, row2) =>
          row1.discount_percentage - row2.discount_percentage,
      },
      {
        title: currentDictionary.thRating,
        key: 'rating_display',
        sorter: (row1, row2) => row1.rating - row2.rating,
      },
      {
        title: currentDictionary.thQtdRating,
        key: 'qtd_rating_display',
        sorter: (row1, row2) => row1.qtdRating - row2.qtdRating,
      },
      {
        title: currentDictionary.thEdit,
        key: 'edit',
        render(row) {
          return h(
            NButton,
            {
              strong: true,
              tertiary: true,
              size: 'small',
              type: 'info',
              onClick: () => {
                emit('edit', row);
              },
            },
            { default: () => 'Editar' }
          );
        },
      },
      {
        title: currentDictionary.thRemove,
        key: 'remove',
        render(row) {
          return h(
            NButton,
            {
              strong: true,
              tertiary: true,
              size: 'small',
              type: 'error',
              onClick: () => {
                emit('remove', row);
              },
            },
            { default: () => 'Excluir' }
          );
        },
      },
    ];

    const data = computed(() => rawProducts.value);

    return {
      columns,
      data,
      pagination,
    };
  },
  components: {
    NDataTable,
  },
});
</script>
