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
import { useUpdateStore } from '@/stores/update';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup() {
    const updateStore = useUpdateStore();
    const { rawUpdates } = storeToRefs(updateStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminUpdates;

    const columns = [
      {
        title: currentDictionary.thLabel,
        key: 'label',
        width: 280,
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
    ];

    const data = computed(() => rawUpdates.value);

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
