<template>
  <GeneralLoader v-if="!category?.id" />
  <n-flex vertical style="padding: 2rem">
    <n-flex align="center" justify="space-between" row :wrap="true">
      <n-h2> {{ category?.label }} </n-h2>
      <GeneralSort @change="handleOrder" />
    </n-flex>
    <transition name="fade" mode="out-in">
      <n-flex
        v-if="isRequestOngoing"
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
      <n-grid
        v-else-if="category?.products?.length"
        :x-gap="15"
        :y-gap="15"
        cols="1 s:2 m:3 l:4 xl:5 2xl:5"
        responsive="screen"
      >
        <n-grid-item
          v-for="product in category?.products"
          :key="`${product.id}`"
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
      <p v-else style="text-align: center">
        Esta categoria não possui produtos
      </p>
    </transition>
    <GeneralPagination
      v-if="category?.products?.length"
      :page="currentPage"
      :pageCount="totalPages"
      @update="handlePaginate"
    />
  </n-flex>
  <GeneralFooter
    v-if="rawInformation"
    :fixed="category?.products?.length ? false : true"
    :hasCategories="true"
  />
  <n-skeleton
    v-else
    :count="1"
    :rows="5"
    :animated="true"
    style="margin-top: 10px"
  />
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { NFlex, NH2, NSkeleton, NGrid, NGridItem } from 'naive-ui';
import { useCategoryStore } from '@/stores/category';
import { storeToRefs } from 'pinia';
import { useSlideStore } from '@/stores/slide';
import { useInformationStore } from '@/stores/information';
import { useLoadingStore } from '@/stores/loading';
import { useUpdateStore } from '@/stores/update';
import { useCartStore } from '@/stores/cart';
import GeneralFooter from '@/components/GeneralFooter.vue';
import GeneralLoader from '@/components/GeneralLoader.vue';
import GeneralProduct from '@/components/GeneralProduct.vue';
import GeneralSort from '@/components/GeneralSort.vue';
import GeneralPagination from '@/components/GeneralPagination.vue';

export default {
  setup() {
    const router = useRouter();

    const currentCategory = ref(null);

    const categoryStore = useCategoryStore();
    const {
      getCategoryByName,
      initCategories,
      setCurrentPage,
      setCurrentOrder,
    } = categoryStore;
    const { isRequestOngoing, totalPages, currentPage } =
      storeToRefs(categoryStore);

    const loadingStore = useLoadingStore();
    const { stopIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;
    const { rawInformation } = storeToRefs(informationStore);

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;

    const cartStore = useCartStore();
    const { initLastCart } = cartStore;
    const { cart } = storeToRefs(cartStore);

    const handleOrder = async (value) => {
      const { name } = router.currentRoute.value.params;
      setCurrentOrder(value);

      const category = await getCategoryByName(name);
      currentCategory.value = category;
    };

    const handlePaginate = async (value) => {
      const { name } = router.currentRoute.value.params;
      setCurrentPage(value);

      const category = await getCategoryByName(name);
      currentCategory.value = category;
    };

    onMounted(() => {
      const init = async () => {
        await initCategories();
        const { name } = router.currentRoute.value.params;
        const category = await getCategoryByName(name);
        if (!category?.id) return router.push('/');

        currentCategory.value = category;

        if (isLoading.value) stopIsLoading();

        await Promise.all([
          initInformation(),
          initSlides(),
          initUpdates()
        ]);

        if (!cart.value.length) initLastCart();
      };

      init();
    });

    watch(
      () => router.currentRoute.value.params,
      async (params) => {
        const { name } = params;
        const category = await getCategoryByName(name);
        currentCategory.value = category;
      }
    );

    return {
      category: currentCategory,
      isRequestOngoing,
      rawInformation,
      handleOrder,
      handlePaginate,
      totalPages,
      currentPage,
    };
  },
  components: {
    NFlex,
    NH2,
    NSkeleton,
    GeneralFooter,
    GeneralLoader,
    NGrid,
    NGridItem,
    GeneralProduct,
    GeneralSort,
    GeneralPagination,
  },
};
</script>
