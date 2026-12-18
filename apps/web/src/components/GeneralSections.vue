<template>
  <ul
    v-if="benefits.length"
    class="ui-benefits"
    :aria-label="dictionary.benefitsLabel"
  >
    <li v-for="benefit in benefits" :key="benefit.key" class="ui-benefit">
      <span class="ui-benefit__icon" aria-hidden="true">
        <Icon :size="20"><component :is="benefit.icon" /></Icon>
      </span>
      <span class="ui-benefit__copy">
        <strong>{{ benefit.title }}</strong>
        <small>{{ benefit.text }}</small>
      </span>
    </li>
  </ul>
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
      <n-flex align="end" justify="space-between" row :wrap="true">
        <div class="ui-section-head">
          <span class="ui-section-head__eyebrow">
            {{ dictionary.eyebrowAllProducts }}
          </span>
          <n-h2>{{ dictionary.titleAllProducts }}</n-h2>
          <p class="ui-section-head__text">
            {{ dictionary.subtitleAllProducts }}
          </p>
        </div>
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
    <Icon :size="40" color="#d03050">
      <ErrorOutlineRound />
    </Icon>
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
  NButton,
  NGrid,
  NGridItem,
  NH2,
  NFlex,
  NSkeleton,
} from 'naive-ui';
import { Icon } from '@vicons/utils';
import {
  ErrorOutlineRound,
  LocalShippingOutlined,
  PixOutlined,
  StarBorderRound,
  StorefrontOutlined,
} from '@vicons/material';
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
    const { cart } = storeToRefs(cartStore);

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

      if (!cart.value.length) initLastCart();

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

    // Só promete o que a loja oferece: retirada e entrega seguem a configuração.
    const benefits = computed(() => {
      if (!information.value) return [];
      const d = dictionary.value.components.GeneralSections;
      const delivery = information.value.delivery ?? {};
      return [
        { key: 'pix', icon: PixOutlined, title: d.benefitPixTitle, text: d.benefitPixText, show: true },
        { key: 'withdrawal', icon: StorefrontOutlined, title: d.benefitWithdrawalTitle, text: d.benefitWithdrawalText, show: delivery.hasWithdrawal },
        { key: 'shipping', icon: LocalShippingOutlined, title: d.benefitShippingTitle, text: d.benefitShippingText, show: delivery.hasShipping },
        { key: 'rating', icon: StarBorderRound, title: d.benefitRatingTitle, text: d.benefitRatingText, show: true },
      ].filter(({ show }) => show);
    });

    onMounted(async () => {
      await initAll();
    });

    return {
      benefits,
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
    Icon,
    ErrorOutlineRound,
    GeneralPagination,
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

<style scoped>
/* Faixa de vantagens: costura o banner à vitrine, na mesma largura do banner. */
.ui-benefits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  width: calc(100% - 30px);
  max-width: 1200px;
  margin: 14px auto 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--primary-color-transparent);
  border-radius: 12px;
  background:
    linear-gradient(90deg, var(--primary-color-transparent), transparent 70%),
    var(--primary-color-transparent);
  overflow: hidden;
}

.ui-benefit {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 18px;
}

.ui-benefit + .ui-benefit {
  border-left: 1px dashed color-mix(in srgb, var(--primary-color) 35%, transparent);
}

.ui-benefit__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--primary-color);
  color: #fff;
}

html[data-theme='dark'] .ui-benefit__icon {
  color: #18181c;
}

.ui-benefit__copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.ui-benefit__copy strong {
  font-size: 14px;
}

.ui-benefit__copy small {
  font-size: 12.5px;
  opacity: 0.7;
}

@media (max-width: 731px) {
  .ui-benefits {
    grid-template-columns: repeat(2, 1fr);
  }

  .ui-benefit {
    gap: 8px;
    padding: 10px;
  }

  .ui-benefit + .ui-benefit {
    border-left: 0;
  }

  .ui-benefit:nth-child(even) {
    border-left: 1px dashed color-mix(in srgb, var(--primary-color) 35%, transparent);
  }

  .ui-benefit:nth-child(n + 3) {
    border-top: 1px dashed color-mix(in srgb, var(--primary-color) 35%, transparent);
  }

  .ui-benefit__icon {
    width: 30px;
    height: 30px;
  }

  .ui-benefit__copy strong {
    font-size: 13px;
  }

  .ui-benefit__copy small {
    font-size: 11.5px;
  }
}
</style>
