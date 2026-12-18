<template>
  <n-data-table
    class="admin-table ui-shadow"
    :columns="allColumns"
    :data="data"
    :key="data.length"
    :pagination="{ pageSize: 5 }"
    :scroll-x="scrollX"
  >
    <template #empty>
      <n-empty description="Nenhum registro por aqui ainda" />
    </template>
  </n-data-table>
</template>

<script>
import { computed, defineComponent, h, onMounted, onUnmounted, ref } from 'vue';
import { NButton, NDataTable, NEmpty } from 'naive-ui';
import { CreateOutline, TrashOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';

const ACTIONS = {
  edit: { label: 'Editar', type: 'info', icon: CreateOutline },
  remove: { label: 'Excluir', type: 'error', icon: TrashOutline },
};

// Tabela do painel: cada coluna declara `width`, usada como largura mínima.
// Se não couber, só a tabela rola, com as ações sempre à vista.
export default defineComponent({
  props: {
    columns: { type: Array, required: true },
    data: { type: Array, required: true },
    actions: { type: Array, default: () => ['edit', 'remove'] },
    nameKey: { type: String, default: 'label' },
    // (action, row) => motivo para desabilitar a ação, ou nada para liberar.
    disabledReason: { type: Function, default: null },
  },
  emits: ['edit', 'remove'],
  setup(props, { emit }) {
    const narrow = window.matchMedia('(max-width: 900px)');
    const isNarrow = ref(narrow.matches);
    const onResize = ({ matches }) => (isNarrow.value = matches);
    onMounted(() => narrow.addEventListener('change', onResize));
    onUnmounted(() => narrow.removeEventListener('change', onResize));

    const renderAction = (action, row) => {
      const { label, type, icon } = ACTIONS[action];
      const reason = props.disabledReason?.(action, row);
      const button = h(
        NButton,
        {
          key: action,
          strong: true,
          tertiary: true,
          size: 'small',
          type,
          disabled: Boolean(reason),
          title: reason ? undefined : label,
          'aria-label': reason || `${label} ${row[props.nameKey]}`,
          onClick: () => emit(action, row),
        },
        {
          icon: () => h(Icon, null, { default: () => h(icon) }),
          default: isNarrow.value ? undefined : () => label,
        }
      );
      // Botão desabilitado não recebe hover: o motivo fica no invólucro.
      return reason
        ? h('span', { key: action, class: 'admin-table-disabled', title: reason }, [button])
        : button;
    };

    const allColumns = computed(() => [
      ...props.columns,
      {
        title: 'Ações',
        key: 'actions',
        fixed: 'right',
        align: 'right',
        width: props.actions.length * (isNarrow.value ? 44 : 96) + 28,
        render: (row) =>
          h(
            'div',
            { class: 'admin-table-actions' },
            props.actions.map((action) => renderAction(action, row))
          ),
      },
    ]);
    const scrollX = computed(() =>
      allColumns.value.reduce((sum, { width }) => sum + width, 0)
    );

    return { allColumns, scrollX };
  },
  components: { NDataTable, NEmpty },
});
</script>

<style scoped>
.admin-table :deep(.n-data-table-td) {
  word-break: normal;
  overflow-wrap: break-word;
}

.admin-table :deep(.n-data-table-th__title) {
  word-break: normal;
}

.admin-table :deep(.admin-table-actions) {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.admin-table :deep(.admin-table-disabled) {
  display: inline-flex;
  cursor: not-allowed;
}

.admin-table :deep(.admin-swatch) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.92em;
}

.admin-table :deep(.admin-swatch-color) {
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid rgba(128, 128, 128, 0.45);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.15);
}

.admin-table :deep(.admin-badge) {
  display: inline-block;
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 0.78em;
  font-weight: 600;
  vertical-align: middle;
  color: #8a5a00;
  background-color: rgba(240, 160, 32, 0.18);
}

html[data-theme='dark'] .admin-table :deep(.admin-badge) {
  color: #f5c46b;
  background-color: rgba(240, 160, 32, 0.16);
}

.admin-table :deep(.admin-thumb) {
  display: block;
  width: 48px;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 4px;
  background-color: rgba(128, 128, 128, 0.15);
}

.admin-table :deep(.admin-thumb.wide) {
  width: 84px;
  aspect-ratio: 16 / 9;
}

.admin-table :deep(.n-data-table__pagination) {
  flex-wrap: wrap;
}
</style>
