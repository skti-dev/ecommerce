<template>
  <n-data-table
    ref="table"
    :columns="columns"
    :data="data"
    class="ui-shadow"
    :pagination="pagination"
    :key="`order-${data.length}`"
  ></n-data-table>
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { NDataTable, NButton } from 'naive-ui';
import { useOrderStore } from '@/stores/order';

export default defineComponent({
  emits: ['edit'],
  setup(_, { emit }) {
    const orderStore = useOrderStore();
    const { rawOrders } = storeToRefs(orderStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminOrders;

    const pagination = {
      pageSize: 5,
    };

    const columns = [
      {
        title: currentDictionary.thId,
        key: 'id',
      },
      {
        title: 'ID do pedido',
        key: 'order_number_display',
        sorter: (row1, row2) => row1.orderNumber - row2.orderNumber,
        defaultSortOrder: 'descend',
      },
      {
        title: 'Nome do cliente',
        key: 'costumer.name',
        sorter: 'default',
      },
      {
        title: 'Preço da compra',
        key: 'price_display',
        sorter: (row1, row2) => row1.totalPrice - row2.totalPrice,
      },
      {
        title: 'Data',
        key: 'formattedDate',
        sorter: 'default',
      },
      {
        title: 'Status do pagamento',
        key: 'payment_status_display',
        sorter: 'default',
      },
      {
        title: 'Status do envio',
        key: 'delivery_status_display',
        sorter: 'default',
      },
      {
        title: 'Status do pedido',
        key: 'order_status_display',
        sorter: 'default',
      },
      {
        title: 'Editar',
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
    ];

    const data = computed(() => rawOrders.value);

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
