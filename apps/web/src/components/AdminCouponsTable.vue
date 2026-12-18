<template>
  <AdminTable
    :columns="columns"
    :data="data"
    @edit="$emit('edit', $event)"
    @remove="$emit('remove', $event)"
  />
</template>

<script>
import { computed, defineComponent } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import AdminTable from './AdminTable.vue';
import { useCouponStore } from '@/stores/coupon';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup() {
    const couponStore = useCouponStore();
    const { rawCoupons } = storeToRefs(couponStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminCoupons;

    const columns = [
      {
        title: currentDictionary.thLabel,
        key: 'label',
        width: 200,
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
      {
        title: currentDictionary.thDiscountPercentage,
        key: 'discount_percentage',
        width: 160,
        sorter: 'default',
      },
    ];

    const data = computed(() => rawCoupons.value);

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
