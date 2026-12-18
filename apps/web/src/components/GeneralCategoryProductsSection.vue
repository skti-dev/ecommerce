<template>
  <div v-if="hasError" class="ui-error" style="min-height: 300px">
    <n-h2
      v-if="currentSection.label"
      style="width: 100%"
      :id="`${currentSection.query_label}`"
    >
      <span v-text="currentSection.label"></span>
    </n-h2>
    <p v-text="'Erro ao carregar a seção'"></p>
    <n-button
      @click="update"
      :aria-label="`Erro ao carregar a seção: Clique para tentar novamente`"
    >
      {{ 'Clique para tentar novamente' }}
    </n-button>
  </div>
  <n-flex
    v-else-if="isRequestOngoing"
    justify="center"
    align="center"
    style="margin-top: 15px"
    :wrap="true"
    gap="15px"
  >
    <n-skeleton height="50px" :sharp="false" />
    <n-skeleton
      width="30%"
      style="min-width: 250px"
      height="300px"
      :sharp="false"
    />
    <n-skeleton
      width="30%"
      style="min-width: 250px"
      height="300px"
      :sharp="false"
    />
    <n-skeleton
      width="30%"
      style="min-width: 250px"
      height="300px"
      :sharp="false"
    />
    <n-skeleton height="50px" :sharp="false" />
  </n-flex>
  <n-flex
    v-else-if="currentSection.products?.length"
    align="end"
    justify="space-between"
    row
    :wrap="true"
    style="margin-bottom: 15px"
  >
    <div
      v-if="hasAnyProductActive(currentSection.products)"
      class="ui-section-head"
    >
      <span class="ui-section-head__eyebrow">
        {{ dictionary.eyebrowCategory }}
      </span>
      <n-h2 :id="`${currentSection.query_label}`">
        {{ currentSection.label }}
      </n-h2>
    </div>
    <n-h2 v-else :id="`${currentSection.query_label}`"></n-h2>
    <GeneralSort @change="handleOrder" :value="currentOrder" />
  </n-flex>
  <div v-else class="ui-error" style="min-height: 300px">
    <n-h2
      v-if="currentSection.label"
      style="width: 100%"
      :id="`${currentSection.query_label}`"
    >
      <span v-text="currentSection.label"></span>
    </n-h2>
    <p v-text="'Seção sem produtos'"></p>
    <n-button
      @click="update"
      :aria-label="`Seção sem produtos: Clique para tentar novamente`"
    >
      {{ 'Clique para tentar novamente' }}
    </n-button>
  </div>
  <n-grid
    :x-gap="15"
    :y-gap="15"
    cols="1 s:2 m:3 l:4 xl:5 2xl:5"
    responsive="screen"
    v-if="currentSection?.products?.length && !isRequestOngoing"
  >
    <n-grid-item
      v-for="product in currentSection.products"
      :key="`${currentSection.id}_${product.id}`"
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
    v-if="!isRequestOngoing && !hasError && currentSection.products?.length"
    :page="currentPage"
    :pageCount="totalPages"
    @update="handlePaginate"
  />
</template>

<script>
import { ref, onMounted, nextTick } from 'vue';
import GeneralSort from './GeneralSort.vue';
import GeneralProduct from './GeneralProduct.vue';
import GeneralPagination from './GeneralPagination.vue';
import { NFlex, NH2, NSkeleton, NGrid, NGridItem, NButton } from 'naive-ui';
import { useCategoryStore } from '@/stores/category';
import { useDictionaryStore } from '@/stores/dictionary';

export default {
  components: {
    NFlex,
    NH2,
    NSkeleton,
    NGrid,
    NGridItem,
    GeneralSort,
    GeneralProduct,
    GeneralPagination,
    NButton,
  },
  props: {
    section: {
      type: Object,
      required: true,
    },
    delay: {
      type: Number,
      default: 0,
    },
  },
  setup(props) {
    const { section, delay } = props;

    const dictionary = useDictionaryStore().dictionary.components.GeneralSections;

    const isRequestOngoing = ref(true);
    const hasError = ref(false);

    const currentSection = ref({ ...section, products: [] });

    const categoryStore = useCategoryStore();
    const { getCategoryByName } = categoryStore;

    const currentPage = ref(1);
    const hasChangedPage = ref(false);
    const totalPages = ref(1);
    const currentOrder = ref('price_asc');

    const update = async () => {
      try {
        isRequestOngoing.value = true;
        const data = await getCategoryByName(currentSection.value.query_label, {
          returnAsObject: true,
          orderValue: currentOrder.value,
          pageValue: currentPage.value,
        });

        if (!data) return;

        if (data.category) {
          currentSection.value.products = data.category.products || [];
        }

        if (data.order) {
          currentOrder.value = data.order;
        }

        currentPage.value = data.page;
        totalPages.value = data.totalPages;

        isRequestOngoing.value = false;
        if (hasError.value) hasError.value = false;
      } catch (error) {
        console.error('Error on update', error);
        hasError.value = true;
        isRequestOngoing.value = false;
      } finally {
        isRequestOngoing.value = false;

        nextTick(() => {
          const isUpdate =
            currentPage.value > 1 ||
            hasChangedPage.value ||
            currentOrder.value !== 'price_asc';

          if (isUpdate) {
            const titleRef = document.querySelector(
              `#${currentSection.value.query_label}`
            );
            if (titleRef) titleRef.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
    };

    const handlePaginate = async (page) => {
      currentPage.value = page;
      hasChangedPage.value = true;
      await update();
    };

    const handleOrder = async (order) => {
      currentOrder.value = order;
      if (currentSection.value.products?.length === 1) return;
      await update();
    };

    const hasAnyProductActive = (products) =>
      products.some((item) => item.is_active);

    onMounted(() => {
      update();
    });

    return {
      dictionary,
      hasAnyProductActive,
      currentPage,
      totalPages,
      handlePaginate,
      handleOrder,
      isRequestOngoing,
      currentSection,
      hasError,
      update,
      currentOrder,
    };
  },
};
</script>
