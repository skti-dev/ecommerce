<template>
  <h1 v-text="dictionary.title" class="ui-wishlist-title ui-wishlist-title--page"></h1>
  <Suspense>
    <GeneralWishlist />
    <template #fallback>
      <n-flex
        justify="center"
        align="center"
        style="margin-top: 15px"
        :wrap="true"
        gap="15px"
      >
        <n-skeleton
          width="30%"
          style="min-width: 300px"
          height="400px"
          :sharp="false"
        />
        <n-skeleton
          width="30%"
          style="min-width: 300px"
          height="400px"
          :sharp="false"
        />
        <n-skeleton
          width="30%"
          style="min-width: 300px"
          height="400px"
          :sharp="false"
        />
      </n-flex>
    </template>
  </Suspense>
</template>

<script>
import { defineComponent, Suspense } from 'vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import GeneralWishlist from '../components/GeneralWishlist.vue';
import { NFlex, NSkeleton } from 'naive-ui';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    return {
      dictionary: dictionary.value.pages.Wishlist,
    };
  },
  components: {
    GeneralWishlist,
    Suspense,
    NFlex,
    NSkeleton,
  },
});
</script>
