<template>
  <AdminModal
    :title="title"
    confirm-label="Excluir"
    confirm-type="error"
    @close="$emit('update:show', false)"
    @confirm="confirm"
  >
    <template #confirmIcon><TrashOutline /></template>
    <p v-if="subtitle" class="confirmation-text">{{ subtitle }}</p>
    <p class="confirmation-text">Esta ação não pode ser desfeita.</p>
    <img
      v-if="isImage"
      class="confirmation-image"
      :src="getUrl(source)"
      :alt="`${source} a ser excluída`"
    />
  </AdminModal>
</template>

<script>
import { defineComponent } from 'vue';
import { TrashOutline } from '@vicons/ionicons5';
import { useFileUpload } from '@/composables/useFileUpload';
import AdminModal from './AdminModal.vue';

export default defineComponent({
  props: {
    title: String,
    subtitle: String,
    isImage: Boolean,
    source: String,
  },
  emits: ['update:show', 'confirm'],
  setup(_, { emit }) {
    const { getUrl } = useFileUpload();

    const confirm = () => {
      emit('confirm', true);
      emit('update:show', false);
    };

    return { getUrl, confirm };
  },
  components: { AdminModal, TrashOutline },
});
</script>

<style scoped>
.confirmation-text {
  margin: 0 0 12px;
  overflow-wrap: anywhere;
}

.confirmation-image {
  display: block;
  width: 100%;
  max-width: 280px;
  max-height: 50vh;
  margin: 8px auto 0;
  object-fit: contain;
  border-radius: 5px;
}
</style>
