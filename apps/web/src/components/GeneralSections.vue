<template>
  <n-flex
    v-if="loadingProducts"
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
  <div
    class="ui-products"
    v-if="information?.pageLayout?.content?.layoutType === 'all'"
  >
    <section>
      <n-flex align="center" justify="space-between" row :wrap="true">
        <n-h2>{{ dictionary.titleAllProducts }}</n-h2>
        <GeneralSort @change="handleOrder" />
      </n-flex>
      <n-grid
        :x-gap="15"
        :y-gap="15"
        cols="1 s:2 m:3 l:4 xl:5 2xl:5"
        responsive="screen"
      >
        <n-grid-item
          v-for="product in rawProducts"
          :key="product.id"
          v-show="product.is_active"
        >
          <GeneralProduct
            :id="product.id"
            :title="product.product_name"
            :image="product.images[0]"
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
      <GeneralPagination
        :page="currentPage"
        :pageCount="totalPages"
        @update="handlePaginate"
      />
    </section>
  </div>
  <div v-else-if="currentCategories.length" class="ui-products">
    <section
      v-for="(category, index) in currentCategories"
      :key="category.id"
      :id="`category-${category.id}`"
    >
      <GeneralCategoryProductsSection
        :section="category"
        :delay="index > 0 ? index * 2000 : 0"
      />
    </section>
  </div>
  <div v-else-if="hasError" class="ui-error" style="min-height: 70svh">
    <p v-text="dictionary.errorTitle"></p>
    <n-button @click="initAll()" :aria-label="`${dictionary.errorButton}`">
      {{ dictionary.errorButton }}
    </n-button>
  </div>
  <GeneralFooter />
</template>

<script>
import { computed, defineComponent, onMounted } from 'vue';
import { useProductStore } from '@/stores/product';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import {
  NCard,
  NButton,
  NGrid,
  NGridItem,
  NH2,
  NFlex,
  NSkeleton,
} from 'naive-ui';
import GeneralProduct from './GeneralProduct.vue';
import GeneralFooter from './GeneralFooter.vue';
import GeneralSort from './GeneralSort.vue';
import GeneralPagination from './GeneralPagination.vue';
import GeneralCategoryProductsSection from './GeneralCategoryProductsSection.vue';
import { useLoadingStore } from '@/stores/loading';
import { useInformationStore } from '@/stores/information';
import { useCategoryStore } from '@/stores/category';
import { useSlideStore } from '@/stores/slide';
import { useUpdateStore } from '@/stores/update';
import { useCartStore } from '@/stores/cart';

export default defineComponent({
  async setup() {

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const cartStore = useCartStore();
    const { initLastCart } = cartStore;

    const loadingStore = useLoadingStore();
    const { stopIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const productStore = useProductStore();
    const {
      initProducts,
      setCurrentPage,
      setCurrentOrder,
      stopLoadingProducts,
    } = productStore;
    const {
      rawProducts,
      products,
      hasError,
      currentPage,
      totalPages,
      loadingProducts,
    } = storeToRefs(productStore);

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;
    const { information } = storeToRefs(informationStore);

    const categoryStore = useCategoryStore();
    const { initCategories } = categoryStore;
    const { rawCategories } = storeToRefs(categoryStore);

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;

    const initAll = async () => {
      if (!isLoading.value) {
        if (
          information.value?.pageLayout?.content?.layoutType === 'all' &&
          rawProducts.length
        )
          return;
        if (
          information.value?.pageLayout?.content?.layoutType !== 'all' &&
          rawCategories.length
        )
          return;
      }

      try {
        await Promise.all([initCategories(), initInformation()]);
        if (
          !information.value?.pageLayout?.content?.layoutType ||
          information.value?.pageLayout?.content?.layoutType === 'all'
        )
          await initProducts();
        else stopLoadingProducts();
      } catch (error) {
        console.error('Error initializing data: ', error);
      } finally {
        if (isLoading.value) stopIsLoading();
      }

      initLastCart();

      await Promise.all([initSlides(), initUpdates()]);
    };

    const handleOrder = (value) => {
      setCurrentOrder(value);
    };

    const handlePaginate = (value) => {
      setCurrentPage(value);
    };

    const currentCategories = computed(() => {
      if (!information.value?.pageLayout?.content?.categories?.length) {
        return rawCategories.value;
      }

      const value = rawCategories.value.filter((category) =>
        information.value?.pageLayout?.content?.categories.includes(category.id)
      );

      return value;
    });

    onMounted(async () => {
      await initAll();
    });

    return {
      currentCategories,
      handleOrder,
      handlePaginate,
      rawProducts,
      products,
      hasError,
      initProducts,
      dictionary: dictionary.value.components.GeneralSections,
      initAll,
      information,
      currentPage,
      totalPages,
      loadingProducts,
    };
  },
  components: {
    GeneralPagination,
    NCard,
    NGrid,
    NGridItem,
    GeneralProduct,
    NButton,
    NH2,
    GeneralFooter,
    GeneralSort,
    NFlex,
    NSkeleton,
    GeneralCategoryProductsSection,
  },
});
</script>
