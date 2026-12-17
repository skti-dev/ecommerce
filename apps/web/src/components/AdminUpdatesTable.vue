<template>
  <n-data-table
    ref="table"
    :columns="columns"
    :data="data"
    class="ui-shadow"
    :pagination="pagination"
  ></n-data-table>
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { NDataTable, NButton } from 'naive-ui';
import { useUpdateStore } from '@/stores/update';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup(_, { emit }) {
    const updateStore = useUpdateStore();
    const { rawUpdates } = storeToRefs(updateStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminUpdates;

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

    const data = computed(() => rawUpdates.value);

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
