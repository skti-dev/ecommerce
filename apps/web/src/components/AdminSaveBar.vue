<template>
  <div class="admin-save-bar">
    <n-button
      type="success"
      strong
      :loading="busy"
      :disabled="busy"
      @click="$emit('save')"
    >
      <template #icon>
        <Icon><SaveOutline /></Icon>
      </template>
      Salvar
    </n-button>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { NButton } from 'naive-ui';
import { SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';

export default defineComponent({
  props: { busy: Boolean },
  emits: ['save'],
  components: { Icon, NButton, SaveOutline },
});
</script>

<style scoped>
.admin-save-bar {
  display: flex;
  justify-content: flex-end;
  max-width: 900px;
}
</style>
