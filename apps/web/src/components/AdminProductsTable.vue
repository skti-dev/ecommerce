<template>
  <AdminTable
    :columns="columns"
    :data="data"
    name-key="product_name"
    @edit="$emit('edit', $event)"
    @remove="$emit('remove', $event)"
  />
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useFileUpload } from '@/composables/useFileUpload';
import AdminTable from './AdminTable.vue';
import { useProductStore } from '@/stores/product';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup() {
    const productStore = useProductStore();
    const { rawProducts } = storeToRefs(productStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminProducts;

    const { getUrl } = useFileUpload();

    const columns = [
      {
        title: 'Imagem',
        key: 'thumb',
        width: 84,
        render: (row) =>
          row.images?.[0]
            ? h('img', {
                class: 'admin-thumb',
                src: getUrl(row.images[0]),
                alt: '',
                loading: 'lazy',
              })
            : h('span', { class: 'admin-thumb' }),
      },
      {
        title: currentDictionary.thProductName,
        key: 'product_name',
        width: 220,
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
      {
        title: currentDictionary.thProductCategory,
        key: 'category_display',
        width: 170,
        sorter: 'default',
      },
      {
        title: currentDictionary.thPrice,
        key: 'price_display',
        width: 130,
        sorter: (row1, row2) => row1.price - row2.price,
      },
      {
        title: 'Estoque (Medida)',
        key: 'stock_display',
        width: 170,
        sorter: (row1, row2) => row1.stock - row2.stock,
      },
      {
        title: currentDictionary.thIsActive,
        key: 'is_active_display',
        width: 130,
        sorter: 'default',
      },
      {
        title: currentDictionary.thDiscountPercentage,
        key: 'discount_percentage',
        width: 140,
        sorter: (row1, row2) =>
          row1.discount_percentage - row2.discount_percentage,
      },
      {
        title: currentDictionary.thRating,
        key: 'rating_display',
        width: 130,
        sorter: (row1, row2) => row1.rating - row2.rating,
      },
      {
        title: currentDictionary.thQtdRating,
        key: 'qtd_rating_display',
        width: 170,
        sorter: (row1, row2) => row1.qtdRating - row2.qtdRating,
      },
    ];

    const data = computed(() => rawProducts.value);

    return {
      columns,
      data,
    };
  },
  components: {
    AdminTable,
  },
});
</script>
