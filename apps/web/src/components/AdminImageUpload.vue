<template>
  <n-form-item
    :label="label"
    :feedback="error"
    :validation-status="error ? 'error' : undefined"
    :show-require-mark="false"
  >
    <n-upload
      class="admin-upload"
      accept="image/png,image/jpeg,image/webp,image/gif"
      list-type="image"
      :file-list="files"
      :max="max"
      :multiple="max > 1"
      :default-upload="false"
      :show-preview-button="false"
      always-show-actions
      :disabled="disabled || pending > 0"
      @before-upload="send"
      @update:file-list="update"
    >
      <n-upload-dragger
        role="button"
        tabindex="0"
        :aria-label="`Enviar ${label}`"
        @keydown.enter.prevent="$event.currentTarget.click()"
        @keydown.space.prevent="$event.currentTarget.click()"
      >
        <n-icon size="28" depth="3"><ArchiveOutline /></n-icon>
        <p class="admin-upload-title">
          {{ status }}
        </p>
        <p class="admin-upload-hint">
          JPG, PNG, WebP ou GIF de até 2 MB. {{ hint }}
        </p>
      </n-upload-dragger>
    </n-upload>
  </n-form-item>
</template>

<script>
import { computed, defineComponent, ref, watch } from 'vue';
import { NFormItem, NIcon, NUpload, NUploadDragger } from 'naive-ui';
import { ArchiveOutline } from '@vicons/ionicons5';
import { useFileUpload } from '@/composables/useFileUpload';

const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

// Envia a imagem assim que é escolhida; o formulário guarda só o nome salvo.
export default defineComponent({
  props: {
    value: { type: Array, default: () => [] },
    label: String,
    hint: String,
    max: { type: Number, default: 1 },
    disabled: Boolean,
  },
  emits: ['update:value', 'update:busy'],
  setup(props, { emit }) {
    const { uploadFile, getUrl } = useFileUpload();
    const files = ref([]);
    const error = ref('');
    const pending = ref(0);
    const status = computed(() => {
      if (pending.value) return 'Enviando...';
      if (files.value.length >= props.max)
        return 'Remova uma imagem para enviar outra';
      return 'Clique ou arraste para enviar';
    });
    const nameOf = (file) => file.savedName || file.name;

    watch(
      () => props.value,
      (names) => {
        if (names.join() === files.value.map(nameOf).join()) return;
        files.value = names.map((name) => ({
          id: name,
          name,
          url: getUrl(name),
          status: 'finished',
        }));
      },
      { immediate: true }
    );

    const refuse = (file, reason) => {
      const message = `${file.name}: ${reason}`;
      error.value = error.value ? `${error.value}. ${message}` : message;
      return false;
    };

    const send = async ({ file }) => {
      if (!pending.value) error.value = '';
      if (!TYPES.includes(file.type))
        return refuse(file, 'use uma imagem JPG, PNG, WebP ou GIF');
      if (file.file.size > 2 * 1024 * 1024)
        return refuse(file, 'a imagem passa de 2 MB');

      pending.value += 1;
      emit('update:busy', true);
      const response = await uploadFile(file.file);
      pending.value -= 1;
      emit('update:busy', pending.value > 0);

      if (response.error) return refuse(file, response.error);
      file.savedName = response.name;
      file.status = 'finished';
      return true;
    };

    const update = (list) => {
      files.value = list;
      emit('update:value', list.map(nameOf));
    };

    return { files, error, pending, status, send, update };
  },
  components: { ArchiveOutline, NFormItem, NIcon, NUpload, NUploadDragger },
});
</script>

<style scoped>
.admin-upload :deep(.n-upload-trigger) {
  width: 100%;
}

.admin-upload :deep(.n-upload-dragger) {
  padding: 16px;
}

.admin-upload :deep(.n-upload-dragger:focus-visible) {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}

.admin-upload :deep(.n-upload-file-info__thumbnail img) {
  aspect-ratio: 1;
  object-fit: cover;
}

.admin-upload-title {
  margin: 6px 0 4px;
  font-size: 15px;
}

.admin-upload-hint {
  margin: 0;
  font-size: 13px;
  opacity: 0.75;
}
</style>
