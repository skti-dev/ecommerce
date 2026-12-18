<template>
  <n-button
    strong
    secondary
    :type="isWishlist ? 'error' : 'default'"
    v-tippy="label"
    :aria-label="label"
    :class="{ 'is-popping': isPopping }"
    @click="toggleWishlist()"
  >
    <Icon :size="16">
      <Heart />
    </Icon>
    <span v-if="fullLabelButton" class="ui-label-button" v-text="label"></span>
  </n-button>
</template>

<script>
import { computed, defineComponent, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { Icon } from '@vicons/utils';
import { Heart } from '@vicons/fa';
import { NButton } from 'naive-ui';
import { usePop } from '@/composables/usePop';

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

    const { isPopping, pop } = usePop();

    const toggleWishlist = () => {
      isWishlist.value = !isWishlist.value;

      if (isWishlist.value) {
        localStorage.setItem(lsWishlistKey, true);
        pop();
      } else localStorage.removeItem(lsWishlistKey);
    };

    const label = computed(() => {
      const { addToWishlist, removeFromWishlist } =
        dictionary.value.components.GeneralProduct;
      return isWishlist.value ? removeFromWishlist : addToWishlist;
    });

    return { label, toggleWishlist, isWishlist, isPopping };
  },
  components: {
    Icon,
    Heart,
    NButton,
  },
});
</script>
