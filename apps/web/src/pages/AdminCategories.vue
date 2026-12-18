<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="categories-config"> {{ dictionary.titleCategories }} </n-h2>

      <n-button
        type="primary"
        strong
        @click="openAddCategoriesModal()"
        :aria-label="`${dictionary.addCategories}`"
      >
        <template #icon>
          <Icon :size="20">
            <PlusFilled />
          </Icon>
        </template>
        <span v-text="dictionary.addCategories"></span>
      </n-button>
    </div>

    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingCategories"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminCategoriesTable
        v-else
        @edit="editCategoriesEvent"
        @remove="removeCategoriesEvent"
      />
    </Transition>

    <GeneralCategoryModal
      v-if="showAddCategory"
      @update:show="
        () => {
          showAddCategory = false;
          resetCurrentCategory();
        }
      "
      @save="saveCategoryEvent"
      :category="currentCategory"
      :isRequestOngoing="isRequestOngoing"
    />

    <GeneralConfirmationModal
      v-if="showDeleteCategory"
      :title="`${dictionary.deleteModalTitle}: ${currentCategory.label}`"
      :subtitle="`${dictionary.deleteModalSubtitle}: ${currentCategory.label}`"
      @update:show="
        () => {
          showDeleteCategory = false;
          resetCurrentCategory();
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
import AdminCategoriesTable from '../components/AdminCategoriesTable.vue';
import GeneralCategoryModal from '../components/GeneralCategoryModal.vue';
import GeneralConfirmationModal from '../components/GeneralConfirmationModal.vue';
import { useCategoryStore } from '@/stores/category';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminCategories;

    const categoryStore = useCategoryStore();
    const { addCategory, removeCategory, editCategory } = categoryStore;
    const { isRequestOngoing, loadingCategories } = storeToRefs(categoryStore);

    const showAddCategory = ref(false);
    const showDeleteCategory = ref(false);

    const emptyCategory = {
      label: '',
    };
    const currentCategory = ref(emptyCategory);

    const resetCurrentCategory = () => {
      currentCategory.value = emptyCategory;
    };

    const openAddCategoriesModal = () => {
      resetCurrentCategory();
      showAddCategory.value = true;
    };

    const fetchEvent = async (fc, params, { isRemove, onRefused } = {}) => {
      const { message, status, stopped } = await fc(params);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });

        if (!isRemove) {
          showAddCategory.value = false;
        } else {
          showDeleteCategory.value = false;
        }

        return;
      }

      if (onRefused?.(message)) return;
      toast.error(message, {
        closeOnClick: true,
      });
    };

    const saveCategoryEvent = async (category, onRefused) => {
      const fc = !category.id ? addCategory : editCategory;
      await fetchEvent(fc, category, { onRefused });
    };

    const editCategoriesEvent = (category) => {
      currentCategory.value = {
        ...category,
      };
      showAddCategory.value = true;
    };

    const removeCategoriesEvent = (category) => {
      currentCategory.value = {
        ...category,
      };
      showDeleteCategory.value = true;
    };

    const handleConfirmRemove = () => {
      if (!currentCategory.value.id) return;
      fetchEvent(removeCategory, currentCategory.value, { isRemove: true });
    };

    return {
      dictionary: currentDictionary,
      openAddCategoriesModal,
      showAddCategory,
      saveCategoryEvent,
      currentCategory,
      editCategoriesEvent,
      removeCategoriesEvent,
      showDeleteCategory,
      handleConfirmRemove,
      resetCurrentCategory,
      isRequestOngoing,
      loadingCategories,
    };
  },
  components: {
    NFlex,
    NH2,
    Icon,
    PlusFilled,
    NButton,
    AdminCategoriesTable,
    GeneralCategoryModal,
    GeneralConfirmationModal,
    NSkeleton,
  },
});
</script>
