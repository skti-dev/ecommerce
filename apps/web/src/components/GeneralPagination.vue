<template>
  <n-flex
    v-if="pageCount > 1"
    align="center"
    justify="center"
    style="margin-top: 20px"
  >
    <n-pagination v-model:page="currentPage" :page-count="pageCount" />
  </n-flex>
</template>

<script>
import { defineComponent, ref, watch } from 'vue';
import { NPagination, NFlex } from 'naive-ui';

export default defineComponent({
  emits: ['update'],
  props: {
    page: {
      type: Number,
      required: true,
    },
    pageCount: {
      type: Number,
      required: true,
    },
  },
  async setup(props, { emit }) {
    const currentPage = ref(props.page || 1);

    watch(
      () => currentPage.value,
      (newPage) => {
        emit('update', newPage);
      }
    );

    return {
      currentPage,
    };
  },
  components: {
    NPagination,
    NFlex,
  },
});
</script>
