<template>
  <n-button
    v-if="!isWishlist"
    strong
    secondary
    v-tippy="dictionary.addToWishlist"
    @click="addToWishlist()"
    :aria-label="`${dictionary.addToWishlist}`"
  >
    <Icon :size="16">
      <Heart />
    </Icon>
    <span
      v-if="fullLabelButton"
      class="ui-label-button"
      v-text="dictionary.addToWishlist"
    ></span>
  </n-button>
  <n-button
    v-else
    strong
    secondary
    type="error"
    v-tippy="dictionary.removeFromWishlist"
    @click="removeFromWishlist()"
    :aria-label="`${dictionary.removeFromWishlist}`"
  >
    <Icon :size="16">
      <Heart />
    </Icon>
    <span
      v-if="fullLabelButton"
      class="ui-label-button"
      v-text="dictionary.removeFromWishlist"
    ></span>
  </n-button>
</template>

<script>
import { defineComponent, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { Icon } from '@vicons/utils';
import { Heart } from '@vicons/fa';
import { NButton } from 'naive-ui';

export default defineComponent({
  props: {
    isWishlist: Boolean,
    id: [Number, String],
    fullLabelButton: Boolean,
  },
  setup(props) {
    const dictionaryStore = useDictionaryStore();
    const { lsProductPrefix } = dictionaryStore;
    const { dictionary } = storeToRefs(dictionaryStore);

    const lsWishlistKey = `${lsProductPrefix}${props.id}`;
    const getLsValue = () => {
      try {
        return Boolean(localStorage.getItem(lsWishlistKey));
      } catch (err) {
        return false;
      }
    };
    const lsValue = getLsValue();
    const isWishlist = ref(props.isWishlist || lsValue || false);

    const addToWishlist = () => {
      isWishlist.value = true;
      localStorage.setItem(lsWishlistKey, true);
    };

    const removeFromWishlist = () => {
      isWishlist.value = false;
      localStorage.removeItem(lsWishlistKey);
    };

    return {
      dictionary: dictionary.value.components.GeneralProduct,
      addToWishlist,
      removeFromWishlist,
      isWishlist,
    };
  },
  components: {
    Icon,
    Heart,
    NButton,
  },
});
</script>
