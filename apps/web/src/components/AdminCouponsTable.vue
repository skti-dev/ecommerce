<template>
  <n-data-table
    ref="table"
    :columns="columns"
    :data="data"
    class="ui-shadow"
    :key="`coupon-${data.length}`"
    :pagination="pagination"
  ></n-data-table>
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { NDataTable, NButton } from 'naive-ui';
import { useCouponStore } from '@/stores/coupon';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup(_, { emit }) {
    const couponStore = useCouponStore();
    const { rawCoupons } = storeToRefs(couponStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminCoupons;

    const pagination = {
      pageSize: 5,
    };

    const columns = [
      {
        title: currentDictionary.thId,
        key: 'id',
      },
      {
        title: currentDictionary.thLabel,
        key: 'label',
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
      {
        title: currentDictionary.thDiscountPercentage,
        key: 'discount_percentage',
        sorter: 'default',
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

    const data = computed(() => rawCoupons.value);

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
