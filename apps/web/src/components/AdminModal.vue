<template>
  <n-drawer
    show
    :width="`min(${width}px, 100vw)`"
    :close-on-esc="false"
    :aria-label="title"
    @update:show="close"
  >
    <n-drawer-content
      header-class="admin-modal-header"
      body-content-class="admin-modal-body"
      footer-class="admin-modal-footer"
    >
      <template #header>
        <span class="admin-modal-title">{{ title }}</span>
        <n-button
          quaternary
          circle
          :aria-label="`Fechar ${title}`"
          @click="close"
        >
          <template #icon>
            <Icon><CloseOutline /></Icon>
          </template>
        </n-button>
      </template>
      <slot></slot>
      <template #footer>
        <n-button :disabled="busy" @click="close">Cancelar</n-button>
        <n-button
          :type="confirmType"
          strong
          :loading="busy"
          :disabled="busy"
          @click="$emit('confirm')"
        >
          <template #icon>
            <Icon
              ><slot name="confirmIcon"><SaveOutline /></slot
            ></Icon>
          </template>
          {{ confirmLabel }}
        </n-button>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<script>
import { defineComponent, onMounted, onUnmounted } from 'vue';
import { NButton, NDrawer, NDrawerContent } from 'naive-ui';
import { CloseOutline, SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';

// Gaveta lateral de todos os cadastros e confirmações do painel.
export default defineComponent({
  props: {
    title: String,
    width: { type: Number, default: 480 },
    busy: Boolean,
    confirmLabel: { type: String, default: 'Salvar' },
    confirmType: { type: String, default: 'success' },
  },
  emits: ['close', 'confirm'],
  setup(_, { emit }) {
    const close = () => emit('close');

    // Esc dentro de um campo não fecha, para não perder o que foi digitado.
    const closeOnEscape = ({ key, target }) => {
      const isField = target.closest?.('input, textarea, .n-base-selection');
      if (key === 'Escape' && !isField) close();
    };
    onMounted(() => document.addEventListener('keydown', closeOnEscape));
    onUnmounted(() => document.removeEventListener('keydown', closeOnEscape));

    return { close };
  },
  components: {
    CloseOutline,
    Icon,
    NButton,
    NDrawer,
    NDrawerContent,
    SaveOutline,
  },
});
</script>

<!-- A gaveta é desenhada no body, fora do alcance de estilos scoped. -->
<style>
.admin-modal-header .n-drawer-header__main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.admin-modal-title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.admin-modal-body .n-form-item .n-form-item-feedback-wrapper {
  min-height: 32px;
  padding-bottom: 8px;
}

.admin-modal-footer {
  gap: 12px;
}

@media (max-width: 480px) {
  .admin-modal-footer .n-button {
    flex: 1;
  }
}
</style>
