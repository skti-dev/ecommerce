<template>
  <AdminTable
    :columns="columns"
    :data="data"
    :actions="['edit']"
    name-key="order_number_display"
    @edit="$emit('edit', $event)"
  />
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { NButton, NDropdown } from 'naive-ui';
import { ChevronDown } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import {
  ORDER_ACTIONS,
  actionLabel,
  actionsFor,
} from '@/constants/orderActions';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import AdminTable from './AdminTable.vue';
import { useOrderStore } from '@/stores/order';

export default defineComponent({
  emits: ['edit', 'quick'],
  setup(_, { emit }) {
    const orderStore = useOrderStore();
    const { rawOrders } = storeToRefs(orderStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminOrders;

    const columns = [
      {
        title: 'ID do pedido',
        key: 'order_number_display',
        width: 150,
        sorter: (row1, row2) => row1.orderNumber - row2.orderNumber,
        defaultSortOrder: 'descend',
      },
      {
        title: 'Nome do cliente',
        key: 'costumer.name',
        width: 180,
        sorter: 'default',
      },
      {
        title: 'Preço da compra',
        key: 'price_display',
        width: 160,
        sorter: (row1, row2) => row1.totalPrice - row2.totalPrice,
      },
      {
        title: 'Data',
        key: 'formattedDate',
        width: 160,
        sorter: 'default',
      },
      {
        title: 'Status do pagamento',
        key: 'payment_status_display',
        width: 190,
        sorter: 'default',
      },
      {
        title: 'Status do envio',
        key: 'delivery_status_display',
        width: 180,
        sorter: 'default',
      },
      {
        title: 'Status do pedido',
        key: 'order_status_display',
        width: 180,
        sorter: 'default',
      },
    ];

    columns.push({
      title: 'Mudar status',
      key: 'quick_actions',
      width: 190,
      fixed: 'right', // à vista junto de "Ações", mesmo com a tabela rolando
      render: (row) => {
        const actions = actionsFor(row);
        if (!actions.length) return h('span', { style: 'opacity: 0.6' }, '—');
        return h(
          NDropdown,
          {
            trigger: 'click',
            options: actions.map((action) => ({
              key: action.key,
              // O menu abre fora da tabela: cor inline, não CSS com escopo.
              label: action.danger
                ? () => h('span', { style: 'color: #d03050' }, actionLabel(action, row))
                : actionLabel(action, row),
            })),
            onSelect: (key) =>
              emit('quick', row, ORDER_ACTIONS.find((a) => a.key === key)),
          },
          {
            default: () =>
              h(
                NButton,
                {
                  size: 'small',
                  secondary: true,
                  iconPlacement: 'right',
                  'aria-label': `Mudar status do pedido ${row.order_number_display}`,
                },
                {
                  default: () => actionLabel(actions[0], row),
                  icon: () => h(Icon, null, { default: () => h(ChevronDown) }),
                }
              ),
          }
        );
      },
    });

    const data = computed(() => rawOrders.value);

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
