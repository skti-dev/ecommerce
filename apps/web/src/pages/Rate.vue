<template>
  <GeneralCostumerVerificationModal
    v-if="!isValid"
    :orderNumber="routeId"
    @form:valid="formValid"
  />
  <section v-else-if="order" style="margin-bottom: 15px">
    <h2 v-text="dictionary.title" class="ui-checkout-title"></h2>
    <h3 v-text="dictionary.subtitle1" class="ui-checkout-title"></h3>
    <div class="ui-cart-content flex-start">
      <GeneralSmallProduct
        :items="order.cart"
        :hasRating="true"
        @update:rating="rate"
      />
    </div>
    <h3 v-text="dictionary.subtitle2" class="ui-checkout-title"></h3>
    <GeneralOrderInfos />
  </section>
  <GeneralFooter v-if="isValid" :hasCategories="false" />
  <GeneralLoader v-if="loadingOrder && isValid" />
</template>

<script>
import { useSuccessStore } from '@/stores/success';
import { storeToRefs } from 'pinia';
import { defineComponent, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import GeneralCostumerVerificationModal from '../components/GeneralCostumerVerificationModal.vue';
import GeneralSmallProduct from '../components/GeneralSmallProduct.vue';
import GeneralLoader from '../components/GeneralLoader.vue';
import GeneralFooter from '../components/GeneralFooter.vue';
import GeneralOrderInfos from '../components/GeneralOrderInfos.vue';
import { useDictionaryStore } from '@/stores/dictionary';
import { Icon } from '@vicons/utils';
import { Route } from '@vicons/fa';
import { useLoadingStore } from '@/stores/loading';
import { useProductStore } from '@/stores/product';
import { useInformationStore } from '@/stores/information';
import { useCategoryStore } from '@/stores/category';
import { useSlideStore } from '@/stores/slide';
import { useUpdateStore } from '@/stores/update';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const isValid = ref(false);

    const router = useRouter();
    const route = useRoute();

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const successStore = useSuccessStore();
    const { setOrder } = successStore;
    const { order } = storeToRefs(successStore);

    const loadingStore = useLoadingStore();
    const { isLoading } = storeToRefs(loadingStore);
    const { stopIsLoading } = loadingStore;

    const loadingOrder = ref(true);

    const productStore = useProductStore();
    const { initProducts, rateProduct } = productStore;

    const informationStore = useInformationStore();
    const { initInformation, openDeliveryAddressOnMaps } = informationStore;

    const categoryStore = useCategoryStore();
    const { initCategories } = categoryStore;

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;

    const initAll = async () => {
      if (loadingOrder.value) loadingOrder.value = false;

      if (isLoading.value) stopIsLoading();

      await Promise.all([
        initCategories(),
        initInformation(),
        initProducts(),
        initSlides(),
        initUpdates()
      ]);
    };

    const rate = async ({ rating, item }) => {
      if (!rating || !item.id) {
        toast.error('Erro ao avaliar o produto');
        return;
      }

      const response = await rateProduct({
        product: item,
        rating,
        orderNumber: order.value.orderNumber,
        cpf: order.value.costumer.cpf,
      });
      if (!response.status)
        return toast.error(response.message || 'Erro ao avaliar o produto');
      return toast.success(response.message || 'Produto avaliado com sucesso');
    };

    onMounted(async () => {
      if (!route.params.id) {
        router.push('/');
        return;
      }

      if (isLoading.value) stopIsLoading();
    });

    const formValid = async (data) => {
      isValid.value = true;
      setOrder(data);
      await initAll();
    };

    return {
      isValid,
      order,
      dictionary: dictionary.value.pages.Rate,
      loadingOrder,
      openDeliveryAddressOnMaps,
      routeId: route.params.id,
      formValid,
      rate,
    };
  },
  components: {
    GeneralSmallProduct,
    GeneralLoader,
    Icon,
    Route,
    GeneralFooter,
    GeneralCostumerVerificationModal,
    GeneralOrderInfos,
  },
});
</script>
