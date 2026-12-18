<template>
  <div class="ui-product-expanded ui-product-page" v-if="currentProduct?.id">
    <h1 v-text="currentProduct.product_name"></h1>
    <div class="ui-product-expanded-carousel">
      <carousel
        :items-to-show="1"
        :autoplay="autoplayFor(currentProduct.images)"
        :pauseAutoplayOnHover="true"
        :i18n="dictionary"
        :wrap-around="currentProduct.images.length > 1"
        :mouse-drag="currentProduct.images.length > 1"
        :touch-drag="currentProduct.images.length > 1"
        v-if="currentProduct.images?.length"
      >
        <slide v-for="(image, index) in currentProduct.images" :key="index">
          <img
            :src="getUrl(image)"
            :alt="`Visualização referente ao produto: ${currentProduct.product_name}`"
          />
        </slide>

        <template #addons>
          <navigation v-if="currentProduct.images.length > 1" />
          <pagination v-if="currentProduct.images.length > 1" />
        </template>
      </carousel>
      <div v-else class="ui-card-no-image cursor-default">
        <Icon :size="60">
          <HideImageOutlined />
        </Icon>
      </div>
    </div>
    <div class="ui-product-expanded-actions">
      <h3 v-text="dictionary.descriptionLabel"></h3>
      <n-layout :native-scrollbar="false" style="max-height: 250px">
        <p
          style="white-space: pre-line"
          v-text="
            currentProduct.description?.trim() || dictionary.noDescription
          "
        ></p>
      </n-layout>
      <p
        class="ui-text-start"
        v-text="
          `${dictionary.ratingLabel} ${
            (currentProduct.rating && currentProduct.rating > -1) || '--'
          }${currentProduct.qtdRatings ? ` (${currentProduct.qtdRatings})` : ''}`
        "
        :title="`Avaliação: ${currentProduct.rating} | Quantidade de avaliações: (${currentProduct.qtdRatings})`"
      ></p>
      <div
        :class="`ui-product-expanded-prices ${
          theme === themes.light ? 'light' : 'dark'
        }`"
      >
        <div class="ui-card-prices flex-end">
          <p
            v-if="`R$ ${currentPriceDifference}` !== currentFormattedPrice"
            v-text="`${dictionary.priceLabel} R$ ${currentPriceDifference}`"
            :title="`${dictionary.priceLabel} R$ ${currentPriceDifference}`"
          ></p>
          <p
            v-text="`${currentFormattedPrice}`"
            :title="`${currentFormattedPrice}`"
          ></p>
        </div>
        <p class="ui-text-end" v-html="`${currentFormattedDiscount}`"></p>
      </div>
      <div class="ui-product-expanded-buttons">
        <GeneralWishlistButtons
          :id="currentProduct.id"
          :isWishlist="currentProduct.isWishlist"
          :fullLabelButton="true"
        />
        <GeneralProductActions
          customClass="ui-production-expanded-final-buttons"
          :id="currentProduct.id"
          :title="currentProduct.product_name"
          :image="currentProduct.images?.[0]"
          :priceDifference="currentPriceDifference"
          :formattedPrice="currentFormattedPrice"
          :price="currentProduct.price"
          :discount_percentage="currentProduct.discount_percentage"
          :description="currentProduct.description"
          :fullLabelButton="true"
          :cst="currentProduct.cst"
          :ncmsh="currentProduct.ncmsh"
          :dimensions="currentProduct.dimensions"
        />
      </div>
    </div>
  </div>
  <GeneralLoader v-else-if="rawInformation && !currentProduct?.id" />

  <GeneralFooter v-if="rawInformation" :hasCategories="true" />
  <n-skeleton
    v-else
    :count="1"
    :rows="5"
    :animated="true"
    style="margin-top: 10px"
  />
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useCategoryStore } from '@/stores/category';
import { useInformationStore } from '@/stores/information';
import { useLoadingStore } from '@/stores/loading';
import { useProductStore } from '@/stores/product';
import { useSlideStore } from '@/stores/slide';
import { useUpdateStore } from '@/stores/update';
import { useDictionaryStore } from '@/stores/dictionary';
import { useThemeStore } from '@/stores/theme';
import { usePrice } from '@/composables/usePrice';
import { Carousel, Slide, Pagination, Navigation } from 'vue3-carousel';
import { Icon } from '@vicons/utils';
import { HideImageOutlined } from '@vicons/material';
import { NSkeleton, NLayout } from 'naive-ui';
import GeneralWishlistButtons from '@/components/GeneralWishlistButtons.vue';
import GeneralProductActions from '@/components/GeneralProductActions.vue';
import GeneralFooter from '@/components/GeneralFooter.vue';
import GeneralLoader from '@/components/GeneralLoader.vue';
import { autoplayFor } from '@/composables/useCarousel';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  setup() {
    const router = useRouter();
    const currentProduct = ref(null);

    const { getUrl } = useFileUpload();

    const productStore = useProductStore();
    const { getProductByName } = productStore;

    const loadingStore = useLoadingStore();
    const { stopIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;
    const { rawInformation } = storeToRefs(informationStore);

    const categoryStore = useCategoryStore();
    const { initCategories } = categoryStore;

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const currentFormattedPrice = ref('');
    const currentDiscountedPrice = ref('');
    const currentFormattedDiscount = ref('');
    const currentPriceDifference = ref('');

    onMounted(() => {
      const init = async () => {
        const { name } = router.currentRoute.value.params;
        const product = await getProductByName(name);
        if (!product?.id) return router.push('/');

        currentProduct.value = product;

        if (isLoading.value) stopIsLoading();

        const {
          formattedPrice,
          discountedPrice,
          formattedDiscount,
          priceDifference,
        } = usePrice(product.price, product.discount_percentage);

        currentFormattedPrice.value = formattedPrice.value;
        currentDiscountedPrice.value = discountedPrice.value;
        currentFormattedDiscount.value = formattedDiscount.value;
        currentPriceDifference.value = priceDifference.value;

        await Promise.all([
          initCategories(),
          initInformation(),
          initSlides(),
          initUpdates(),
        ]);
      };

      init();
    });

    return {
      getUrl,
      autoplayFor,
      currentProduct,
      isLoading,
      dictionary: dictionary.value.pages.SingleProduct,
      theme,
      themes,
      currentFormattedPrice,
      currentDiscountedPrice,
      currentFormattedDiscount,
      currentPriceDifference,
      rawInformation,
    };
  },
  components: {
    Carousel,
    Slide,
    Pagination,
    Navigation,
    Icon,
    HideImageOutlined,
    NLayout,
    GeneralWishlistButtons,
    GeneralProductActions,
    GeneralFooter,
    GeneralLoader,
    NSkeleton,
  },
});
</script>
