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
import { useImageStore } from '@/stores/image';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup(_, { emit }) {
    const imageStore = useImageStore();
    const { images } = storeToRefs(imageStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminImages;

    const pagination = {
      pageSize: 5,
    };

    const columns = [
      {
        title: currentDictionary.thId,
        key: 'id',
      },
      {
        title: currentDictionary.thImageName,
        key: 'name',
      },
      {
        title: currentDictionary.thImageSize,
        key: 'sizeMb',
        defaultSortOrder: 'ascend',
        sorter: (row1, row2) => row1.size - row2.size,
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

    const data = computed(() => images.value);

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
