<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="slides-config"> {{ dictionary.titleAllSlides }} </n-h2>

      <n-button
        type="primary"
        strong
        @click="openAddSlideModal()"
        :aria-label="`${dictionary.addSlide}`"
      >
        <template #icon>
          <Icon :size="20">
            <PlusFilled />
          </Icon>
        </template>
        <span v-text="dictionary.addSlide"></span>
      </n-button>
    </div>

    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingSlides"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminSlidesTable
        v-else
        @edit="editSlideEvent"
        @remove="removeSlideEvent"
      />
    </Transition>

    <GeneralSlideModal
      v-if="showAddSlide"
      @update:show="
        () => {
          showAddSlide = false;
          resetCurrentSlide();
        }
      "
      @save="saveSlideEvent"
      :slide="currentSlide"
      :isRequestOngoing="isRequestOngoing"
    />

    <GeneralConfirmationModal
      v-if="showDeleteSlide"
      :title="`${dictionary.deleteModalTitle}: ${currentSlide.label}`"
      :subtitle="`${dictionary.deleteModalSubtitle}: ${currentSlide.label}`"
      @update:show="
        () => {
          showDeleteSlide = false;
          resetCurrentSlide();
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
import AdminSlidesTable from '../components/AdminSlidesTable.vue';
import GeneralSlideModal from '../components/GeneralSlideModal.vue';
import GeneralConfirmationModal from '../components/GeneralConfirmationModal.vue';
import { useSlideStore } from '@/stores/slide';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminSlides;

    const slideStore = useSlideStore();
    const { addSlide, removeSlide, editSlide } = slideStore;
    const { isRequestOngoing, loadingSlides } = storeToRefs(slideStore);

    const showAddSlide = ref(false);
    const showDeleteSlide = ref(false);

    const emptySlide = {
      label: '',
      image: '',
      backgroundColor: '',
    };
    const currentSlide = ref(emptySlide);

    const resetCurrentSlide = () => {
      currentSlide.value = emptySlide;
    };

    const openAddSlideModal = () => {
      resetCurrentSlide();
      showAddSlide.value = true;
    };

    const fetchEvent = async (fc, params, { isRemove, onRefused } = {}) => {
      const { message, status, stopped } = await fc(params);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });

        if (!isRemove) {
          showAddSlide.value = false;
        } else {
          showDeleteSlide.value = false;
        }

        return;
      }

      if (onRefused?.(message)) return;
      toast.error(message, {
        closeOnClick: true,
      });
    };

    const saveSlideEvent = async (slide, onRefused) => {
      const fc = !slide.id ? addSlide : editSlide;
      await fetchEvent(fc, slide, { onRefused });
    };

    const editSlideEvent = (slide) => {
      currentSlide.value = {
        ...slide,
      };
      showAddSlide.value = true;
    };

    const removeSlideEvent = (slide) => {
      currentSlide.value = {
        ...slide,
      };
      showDeleteSlide.value = true;
    };

    const handleConfirmRemove = () => {
      if (!currentSlide.value.id) return;
      fetchEvent(removeSlide, currentSlide.value, { isRemove: true });
    };

    return {
      dictionary: currentDictionary,
      openAddSlideModal,
      showAddSlide,
      saveSlideEvent,
      currentSlide,
      editSlideEvent,
      removeSlideEvent,
      showDeleteSlide,
      handleConfirmRemove,
      resetCurrentSlide,
      isRequestOngoing,
      loadingSlides,
    };
  },
  components: {
    NFlex,
    NH2,
    Icon,
    PlusFilled,
    NButton,
    AdminSlidesTable,
    GeneralSlideModal,
    GeneralConfirmationModal,
    NSkeleton,
  },
});
</script>
