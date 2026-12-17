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
    <p v-else v-text="dictionary.emptyWishlist"></p>
    <n-button-group size="large" class="ui-wishlist-buttons">
      <template v-if="wishlistItems.length">
        <Transition name="fade">
          <div
            class="ui-popup-confirm"
            v-if="showConfirmDelete"
            v-click-away="onClickAway"
          >
            <n-button
              secondary
              type="error"
              @click="deleteAll()"
              :aria-label="`${dictionary.confirmDelete}`"
            >
              <Icon>
                <TrashAlt :size="18" />
              </Icon>
              {{ dictionary.confirmDelete }}
            </n-button>
            <n-button
              secondary
              @click="closeConfirmDelete()"
              :aria-label="`${dictionary.cancelDelete}`"
            >
              <Icon>
                <Add :size="18" />
              </Icon>
              {{ dictionary.cancelDelete }}
            </n-button>
          </div>
        </Transition>
        <n-button
          secondary
          type="warning"
          v-tippy="dictionary.removeAllButton"
          :aria-label="`${dictionary.removeAllButton}`"
          @click="openConfirmDelete()"
        >
          <Icon>
            <TrashAlt :size="16" />
          </Icon>
        </n-button>
        <n-button
          primary
          type="success"
          @click="addAllToCart()"
          :aria-label="`${dictionary.addAllButton}`"
        >
          <Icon>
            <ShoppingBasketRound :size="16" />
          </Icon>
          {{ dictionary.addAllButton }}
        </n-button>
      </template>

      <router-link to="/" v-else aria-label="Começar as compras!">
        <n-button
          primary
          type="success"
          :aria-label="`${dictionary.previousStepTitle}`"
        >
          <Icon>
            <Bag :size="20" />
          </Icon>
          {{ dictionary.previousStepTitle }}
        </n-button>
      </router-link>
    </n-button-group>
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
import { NGrid, NGridItem, NButton, NButtonGroup } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { TrashAlt } from '@vicons/fa';
import { ShoppingBasketRound } from '@vicons/material';
import { Bag, Add } from '@vicons/ionicons5';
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
      if (firstClickAway.value) {
        firstClickAway.value = false;
        return;
      }

      showConfirmDelete.value = false;
    };

    const onClickAway = () => {
      closeConfirmDelete();
    };

    const deleteAll = () => {
      Object.keys(localStorage).forEach((key) => {
        if (key && key.startsWith(lsProductPrefix))
          localStorage.removeItem(key);
      });

      wishlistItems.value = [];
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
    NButtonGroup,
    NButton,
    Icon,
    TrashAlt,
    ShoppingBasketRound,
    Bag,
    Add,
  },
});
</script>
