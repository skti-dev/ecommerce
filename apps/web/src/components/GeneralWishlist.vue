<template>
  <section class="ui-wishlist">
    <n-grid
      :x-gap="15"
      :y-gap="15"
      cols="1 s:2 m:3 l:4 xl:5 2xl:5"
      responsive="screen"
      v-if="wishlistItems.length"
    >
      <n-grid-item
        v-for="product in wishlistItems"
        :key="`${product.id}_${product.isWishlist}`"
        v-show="product.is_active"
      >
        <GeneralProduct
          :id="product.id"
          :title="product.product_name || product.title"
          :image="product.images?.[0] || ''"
          :allImages="product.images"
          :price="product.price"
          :discount_percentage="product.discount_percentage"
          :description="product.description"
          :rating="product.rating"
          :qtdRatings="product.qtdRatings"
          :cst="product.cst"
          :ncmsh="product.ncmsh"
          :dimensions="product.dimensions"
          :product_category="product.product_category"
        />
      </n-grid-item>
    </n-grid>
    <div v-else class="ui-empty">
      <Icon :size="48">
        <Heart />
      </Icon>
      <p v-text="dictionary.emptyWishlist"></p>
      <n-button type="success" size="large" @click="$router.push('/')">
        <template #icon>
          <Icon>
            <Bag />
          </Icon>
        </template>
        {{ dictionary.previousStepTitle }}
      </n-button>
    </div>
    <div v-if="wishlistItems.length" class="ui-wishlist-buttons">
      <Transition name="fade">
        <div
          class="ui-popup-confirm"
          v-if="showConfirmDelete"
          v-click-away="onClickAway"
        >
          <n-button secondary type="error" @click="deleteAll()">
            <template #icon>
              <Icon>
                <TrashAlt />
              </Icon>
            </template>
            {{ dictionary.confirmDelete }}
          </n-button>
          <n-button secondary @click="closeConfirmDelete()">
            {{ dictionary.cancelDelete }}
          </n-button>
        </div>
      </Transition>
      <n-button
        secondary
        size="large"
        type="error"
        v-tippy="dictionary.removeAllButton"
        :aria-label="`${dictionary.removeAllButton}`"
        @click="openConfirmDelete()"
      >
        <template #icon>
          <Icon>
            <TrashAlt />
          </Icon>
        </template>
      </n-button>
      <n-button type="success" size="large" @click="addAllToCart()">
        <template #icon>
          <Icon>
            <ShoppingBasketRound />
          </Icon>
        </template>
        {{ dictionary.addAllButton }}
      </n-button>
    </div>
  </section>
  <GeneralFooter :hasCategories="true" />
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 150ms ease-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<script>
import { defineComponent, ref, onMounted } from 'vue';
import { useProductStore } from '@/stores/product';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { NGrid, NGridItem, NButton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { Heart, TrashAlt } from '@vicons/fa';
import { ShoppingBasketRound } from '@vicons/material';
import { Bag } from '@vicons/ionicons5';
import GeneralProduct from './GeneralProduct.vue';
import GeneralFooter from './GeneralFooter.vue';
import { toast } from 'vue3-toastify';
import { useCartStore } from '@/stores/cart';
import { useLoadingStore } from '@/stores/loading';
import { useInformationStore } from '@/stores/information';
import { useCategoryStore } from '@/stores/category';
import { useSlideStore } from '@/stores/slide';
import { useUpdateStore } from '@/stores/update';

export default defineComponent({
  async setup() {
    const dictionaryStore = useDictionaryStore();
    const { lsProductPrefix } = dictionaryStore;
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.GeneralWishlist;
    const firstClickAway = ref(false);

    const loadingStore = useLoadingStore();
    const { stopIsLoading, initIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const productStore = useProductStore();
    const { getProductById } = productStore;
    const { rawProducts } = storeToRefs(productStore);

    const cartStore = useCartStore();
    const { toggleShowCart } = cartStore;
    const { cart } = storeToRefs(cartStore);

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;

    const categoryStore = useCategoryStore();
    const { initCategories } = categoryStore;

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;

    const wishlistItems = ref([]);

    const showConfirmDelete = ref(false);

    const openConfirmDelete = () => {
      showConfirmDelete.value = true;
      firstClickAway.value = true;
    };

    const closeConfirmDelete = () => {
      firstClickAway.value = false;
      showConfirmDelete.value = false;
    };

    // O clique que abre a confirmação também chega aqui; ele não pode fechá-la.
    const onClickAway = () => {
      if (firstClickAway.value) firstClickAway.value = false;
      else closeConfirmDelete();
    };

    const deleteAll = () => {
      Object.keys(localStorage).forEach((key) => {
        if (key && key.startsWith(lsProductPrefix))
          localStorage.removeItem(key);
      });

      wishlistItems.value = [];
      closeConfirmDelete();
    };

    const addAlready = ref(false);
    const addAllToCart = () => {
      if (addAlready.value && cart.value.length) {
        toggleShowCart(true);
        return;
      }

      let total = 0;
      Object.keys(localStorage).forEach((key) => {
        if (key && key.startsWith(lsProductPrefix)) {
          const id = key.split(lsProductPrefix.slice(-1))[1];
          const product = wishlistItems.value.find((item) => item.id === id);
          if (product) {
            const btn = document.querySelector(
              `#${lsProductPrefix}${product.id}`
            );
            if (btn) {
              btn.click();
              total += 1;
            }
          }
        }
      });

      addAlready.value = true;

      setTimeout(() => {
        toast.clearAll();
        toggleShowCart(true);
      }, 100);

      setTimeout(() => {
        toast.success(`${total} ${currentDictionary.addItemsSuccess}`, {
          autoClose: 2000,
          pauseOnHover: false,
          closeOnClick: true,
        });
      }, 500);
    };

    const initAll = async () => {
      if (rawProducts.value.length) {
        const items = [];
        for (const key of Object.keys(localStorage)) {
          if (key && key.startsWith(lsProductPrefix)) {
            const id = key.split(lsProductPrefix.slice(-1))[1];
            const product = rawProducts.value.find((item) => item.id === id);
            if (product) items.push(product);
          }
        }
        wishlistItems.value = items;
        return;
      }
      if (!isLoading.value) initIsLoading();

      await Promise.all([initCategories(), initInformation()]);

      const items = [];
      for (const key of Object.keys(localStorage)) {
        if (key && key.startsWith(lsProductPrefix)) {
          const id = key.split(lsProductPrefix.slice(-1))[1];
          const product = await getProductById(id);
          if (product && !product.status) items.push(product);
        }
      }
      wishlistItems.value = items;
      stopIsLoading();

      await Promise.all([initSlides(), initUpdates()]);
    };

    onMounted(() => {
      initAll();
    });

    return {
      wishlistItems,
      dictionary: currentDictionary,
      showConfirmDelete,
      deleteAll,
      closeConfirmDelete,
      openConfirmDelete,
      onClickAway,
      addAllToCart,
    };
  },
  components: {
    NGrid,
    NGridItem,
    GeneralFooter,
    GeneralProduct,
    NButton,
    Icon,
    TrashAlt,
    Heart,
    ShoppingBasketRound,
    Bag,
  },
});
</script>
