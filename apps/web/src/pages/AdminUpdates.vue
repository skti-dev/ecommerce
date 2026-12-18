<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="updates-config"> {{ dictionary.titleAllUpdates }} </n-h2>

      <n-button
        type="primary"
        strong
        @click="openAddUpdateModal()"
        :aria-label="`${dictionary.addUpdate}`"
      >
        <template #icon>
          <Icon :size="20">
            <PlusFilled />
          </Icon>
        </template>
        <span v-text="dictionary.addUpdate"></span>
      </n-button>
    </div>

    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingUpdates"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminUpdatesTable
        v-else
        @edit="editUpdateEvent"
        @remove="removeUpdateEvent"
      />
    </Transition>

    <GeneralUpdateModal
      v-if="showAddUpdate"
      @update:show="
        () => {
          showAddUpdate = false;
          resetCurrentUpdate();
        }
      "
      @save="saveUpdateEvent"
      :isRequestOngoing="isRequestOngoing"
      :update="currentUpdate"
    />

    <GeneralConfirmationModal
      v-if="showDeleteUpdate"
      :title="`${dictionary.deleteModalTitle}: ${currentUpdate.label}`"
      :subtitle="`${dictionary.deleteModalSubtitle}: ${currentUpdate.label}`"
      @update:show="
        () => {
          showDeleteUpdate = false;
          resetCurrentUpdate();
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
import AdminUpdatesTable from '../components/AdminUpdatesTable.vue';
import GeneralUpdateModal from '../components/GeneralUpdateModal.vue';
import GeneralConfirmationModal from '../components/GeneralConfirmationModal.vue';
import { useUpdateStore } from '@/stores/update';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminUpdates;

    const updateStore = useUpdateStore();
    const { addUpdate, removeUpdate, editUpdate } = updateStore;
    const { isRequestOngoing, loadingUpdates } = storeToRefs(updateStore);

    const showAddUpdate = ref(false);
    const showDeleteUpdate = ref(false);

    const emptyUpdate = {
      label: '',
    };
    const currentUpdate = ref(emptyUpdate);

    const resetCurrentUpdate = () => {
      currentUpdate.value = emptyUpdate;
    };

    const openAddUpdateModal = () => {
      resetCurrentUpdate();
      showAddUpdate.value = true;
    };

    const fetchEvent = async (fc, params, { isRemove, onRefused } = {}) => {
      const { message, status, stopped } = await fc(params);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });

        if (!isRemove) {
          showAddUpdate.value = false;
        } else {
          showDeleteUpdate.value = false;
        }

        return;
      }

      if (onRefused?.(message)) return;
      toast.error(message, {
        closeOnClick: true,
      });
    };

    const saveUpdateEvent = async (update, onRefused) => {
      const fc = !update.id ? addUpdate : editUpdate;
      await fetchEvent(fc, update, { onRefused });
    };

    const editUpdateEvent = (update) => {
      currentUpdate.value = {
        ...update,
      };
      showAddUpdate.value = true;
    };

    const removeUpdateEvent = (update) => {
      currentUpdate.value = {
        ...update,
      };
      showDeleteUpdate.value = true;
    };

    const handleConfirmRemove = () => {
      if (!currentUpdate.value.id) return;
      fetchEvent(removeUpdate, currentUpdate.value, { isRemove: true });
    };

    return {
      dictionary: currentDictionary,
      openAddUpdateModal,
      showAddUpdate,
      saveUpdateEvent,
      currentUpdate,
      editUpdateEvent,
      removeUpdateEvent,
      showDeleteUpdate,
      handleConfirmRemove,
      resetCurrentUpdate,
      isRequestOngoing,
      loadingUpdates,
    };
  },
  components: {
    NFlex,
    NH2,
    Icon,
    PlusFilled,
    NButton,
    AdminUpdatesTable,
    GeneralUpdateModal,
    GeneralConfirmationModal,
    NSkeleton,
  },
});
</script>
