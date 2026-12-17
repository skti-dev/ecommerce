<template>
  <div class="ui-blocker fade-in" @click="closeModal"></div>
  <div class="ui-cart slide-in">
    <n-button
      :aria-label="`${'Fechar confirmação'}`"
      secondary
      round
      type="error"
      @click="closeModal"
      class="ui-close-button"
    >
      <Icon>
        <Times :size="14" />
      </Icon>
    </n-button>
    <h2 class="ui-cart-title" v-text="title"></h2>
    <n-flex vertical class="ui-confirmation">
      <n-p>{{ subtitle }}</n-p>
      <img
        v-if="isImage"
        :src="getUrl(source)"
        :alt="`${source} a ser excluída`"
        style="
          max-height: 700px;
          width: auto;
          max-width: 250px;
          margin: 0 auto 15px auto;
          border-radius: 5px;
        "
      />

      <n-flex justify="end">
        <n-button
          :aria-label="`${dictionary.btnCancel}`"
          secondary
          type="error"
          @click="closeModal"
        >
          {{ dictionary.btnCancel }}
        </n-button>
        <n-button
          :aria-label="`${dictionary.btnConfirm}`"
          secondary
          type="success"
          @click="confirm"
        >
          {{ dictionary.btnConfirm }}
        </n-button>
      </n-flex>
    </n-flex>
  </div>
</template>

<style scoped>
.ui-confirmation {
  padding: 1rem;
}
</style>

<script>
import { defineComponent, onMounted, onUnmounted } from 'vue';
import { NButton, NP, NFlex, NImage } from 'naive-ui';
import { Times } from '@vicons/fa';
import { Icon } from '@vicons/utils';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { handleEscapeKey } from '@/constants/utils';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  props: {
    title: String,
    subtitle: String,
    isImage: Boolean,
    source: String,
  },
  emits: ['update:show', 'confirm'],
  setup(_, { emit }) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary =
      dictionary.value.components.GeneralConfirmationModal;

    const { getUrl } = useFileUpload();

    const closeModal = () => {
      emit('update:show', false);
    };

    const confirm = () => {
      emit('confirm', true);
      closeModal();
    };

    const handleEscapeKeyHandler = (e) => {
      handleEscapeKey(e, closeModal);
    };

    onMounted(() => {
      document.addEventListener('keydown', handleEscapeKeyHandler);
      document.body.style.overflow = 'hidden';
    });

    onUnmounted(() => {
      document.removeEventListener('keydown', handleEscapeKeyHandler);
      document.body.style.overflow = 'auto';
    });

    return {
      getUrl,
      dictionary: currentDictionary,
      closeModal,
      confirm,
    };
  },
  components: {
    NButton,
    Times,
    Icon,
    NP,
    NFlex,
    NImage,
  },
});
</script>
