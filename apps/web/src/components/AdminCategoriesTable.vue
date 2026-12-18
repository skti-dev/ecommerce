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
import { useCategoryStore } from '@/stores/category';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup() {
    const categoryStore = useCategoryStore();
    const { rawCategories } = storeToRefs(categoryStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminCategories;

    const columns = [
      {
        title: currentDictionary.thLabel,
        key: 'label',
        width: 240,
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
    ];

    const data = computed(() => rawCategories.value);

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
