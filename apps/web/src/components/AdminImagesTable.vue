<template>
  <AdminTable
    :columns="columns"
    :data="data"
    :actions="['remove']"
    :disabled-reason="disabledReason"
    name-key="name"
    @remove="$emit('remove', $event)"
  />
</template>

<script>
import { computed, defineComponent, h } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useFileUpload } from '@/composables/useFileUpload';
import AdminTable from './AdminTable.vue';
import { useImageStore } from '@/stores/image';

export default defineComponent({
  emits: ['remove'],
  setup() {
    const imageStore = useImageStore();
    const { images } = storeToRefs(imageStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminImages;

    const { getUrl } = useFileUpload();

    const columns = [
      {
        title: 'Imagem',
        key: 'thumb',
        width: 84,
        render: (row) =>
          row.name
            ? h('img', {
                class: 'admin-thumb',
                src: getUrl(row.name),
                alt: '',
                loading: 'lazy',
              })
            : h('span', { class: 'admin-thumb' }),
      },
      {
        title: currentDictionary.thImageName,
        key: 'name',
        width: 320,
        render: (row) =>
          row.protected
            ? [
                row.name,
                h(
                  'span',
                  { class: 'admin-badge', title: currentDictionary.originalHint },
                  currentDictionary.originalBadge
                ),
              ]
            : row.name,
      },
      {
        title: currentDictionary.thImageSize,
        key: 'sizeMb',
        width: 170,
        defaultSortOrder: 'ascend',
        sorter: (row1, row2) => row1.size - row2.size,
      },
    ];

    const data = computed(() => images.value);

    const disabledReason = (action, row) =>
      action === 'remove' && row.protected ? currentDictionary.originalHint : null;

    return {
      columns,
      data,
      disabledReason,
    };
  },
  components: {
    AdminTable,
  },
});
</script>
