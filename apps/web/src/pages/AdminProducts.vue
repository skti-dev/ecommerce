<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="products-config"> {{ dictionary.titleAllProducts }} </n-h2>

      <n-button
        type="primary"
        strong
        @click="openAddProductModal()"
        :aria-label="`${dictionary.addProduct}`"
      >
        <template #icon>
          <Icon :size="20">
            <PlusFilled />
          </Icon>
        </template>
        <span v-text="dictionary.addProduct"></span>
      </n-button>
    </div>

    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingProducts"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminProductsTable
        v-else
        @edit="editProductEvent"
        @remove="removeProductEvent"
      />
    </Transition>

    <GeneralProductModal
      v-if="showAddProduct"
      @update:show="
        () => {
          showAddProduct = false;
          resetCurrentProduct();
        }
      "
      @save="saveProductEvent"
      :product="currentProduct"
      :isRequestOngoing="isRequestOngoing"
    />

    <GeneralConfirmationModal
      v-if="showDeleteProduct"
      :title="`${dictionary.deleteModalTitle}: ${currentProduct.product_name}`"
      :subtitle="`${dictionary.deleteModalSubtitle}: ${currentProduct.product_name}`"
      @update:show="
        () => {
          showDeleteProduct = false;
          resetCurrentProduct();
        }
      "
      @confirm="handleConfirmRemove"
    />
  </n-flex>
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
import { defineComponent, ref } from 'vue';
import { PlusFilled } from '@vicons/material';
import { Icon } from '@vicons/utils';
import { NFlex, NH2, NButton, NSkeleton } from 'naive-ui';
import AdminProductsTable from '../components/AdminProductsTable.vue';
import GeneralProductModal from '../components/GeneralProductModal.vue';
import GeneralConfirmationModal from '../components/GeneralConfirmationModal.vue';
import { useProductStore } from '@/stores/product';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminProducts;

    const productStore = useProductStore();
    const { addProduct, removeProduct, editProduct } = productStore;
    const { loadingProducts, isRequestOngoing } = storeToRefs(productStore);

    const showAddProduct = ref(false);
    const showDeleteProduct = ref(false);

    const emptyProduct = {
      description: '',
      product_name: '',
      product_category: '',
      price: '',
      stock: '',
      is_active: true,
      discount_percentage: '',
    };
    const currentProduct = ref(emptyProduct);

    const resetCurrentProduct = () => {
      currentProduct.value = emptyProduct;
    };

    const openAddProductModal = () => {
      resetCurrentProduct();
      showAddProduct.value = true;
    };

    const fetchEvent = async (fc, params, isRemove) => {
      const { message, status, stopped } = await fc(params);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });

        if (!isRemove) {
          showAddProduct.value = false;
        } else {
          showDeleteProduct.value = false;
        }

        return;
      }

      toast.error(message, {
        closeOnClick: true,
      });
    };

    const saveProductEvent = async (product) => {
      const fc = !product.id ? addProduct : editProduct;
      await fetchEvent(fc, product);
    };

    const editProductEvent = (product) => {
      currentProduct.value = {
        ...product,
        stock: `${product.stock}`,
        price: `${product.price}`,
        discount_percentage: `${product.discount_percentage}`,
      };
      showAddProduct.value = true;
    };

    const removeProductEvent = (product) => {
      currentProduct.value = {
        ...product,
        price: `${product.price}`,
        discount_percentage: `${product.discount_percentage}`,
      };
      showDeleteProduct.value = true;
    };

    const handleConfirmRemove = () => {
      if (!currentProduct.value.id) return;
      fetchEvent(removeProduct, currentProduct.value, true);
    };

    return {
      dictionary: currentDictionary,
      openAddProductModal,
      showAddProduct,
      saveProductEvent,
      currentProduct,
      editProductEvent,
      removeProductEvent,
      showDeleteProduct,
      handleConfirmRemove,
      resetCurrentProduct,
      loadingProducts,
      isRequestOngoing,
    };
  },
  components: {
    NFlex,
    NH2,
    Icon,
    PlusFilled,
    NButton,
    AdminProductsTable,
    GeneralProductModal,
    GeneralConfirmationModal,
    NSkeleton,
  },
});
</script>
