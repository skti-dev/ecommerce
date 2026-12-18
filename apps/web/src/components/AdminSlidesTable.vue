<template>
  <AdminTable
    :columns="columns"
    :data="data"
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
import { useSlideStore } from '@/stores/slide';

export default defineComponent({
  emits: ['edit', 'remove'],
  setup() {
    const slideStore = useSlideStore();
    const { rawSlides } = storeToRefs(slideStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminSlides;

    const { getUrl } = useFileUpload();

    const columns = [
      {
        title: 'Imagem',
        key: 'thumb',
        width: 112,
        render: (row) =>
          row.image
            ? h('img', {
                class: 'admin-thumb wide',
                src: getUrl(row.image),
                alt: '',
                loading: 'lazy',
              })
            : h('span', { class: 'admin-thumb wide' }),
      },
      {
        title: currentDictionary.thLabel,
        key: 'label',
        width: 200,
        defaultSortOrder: 'ascend',
        sorter: 'default',
      },
      {
        title: currentDictionary.thBackgroundColor,
        key: 'backgroundColor',
        width: 170,
        sorter: 'default',
        render: (row) =>
          row.backgroundColor
            ? h('span', { class: 'admin-swatch' }, [
                h('span', {
                  class: 'admin-swatch-color',
                  style: { backgroundColor: row.backgroundColor },
                  'aria-hidden': 'true',
                }),
                row.backgroundColor,
              ])
            : '—',
      },
    ];

    const data = computed(() => rawSlides.value);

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
