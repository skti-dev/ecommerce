<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="coupons-config"> {{ dictionary.titleAllCoupons }} </n-h2>

      <n-button
        type="primary"
        strong
        @click="openAddCouponModal()"
        :aria-label="`${dictionary.addCoupon}`"
      >
        <template #icon>
          <Icon :size="20">
            <PlusFilled />
          </Icon>
        </template>
        <span v-text="dictionary.addCoupon"></span>
      </n-button>
    </div>

    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingCoupons"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminCouponsTable
        v-else
        @edit="editCouponEvent"
        @remove="removeCouponEvent"
      />
    </Transition>

    <GeneralCouponModal
      v-if="showAddCoupon"
      @update:show="
        () => {
          showAddCoupon = false;
          resetCurrentCoupon();
        }
      "
      @save="saveCouponEvent"
      :isRequestOngoing="isRequestOngoing"
      :coupon="currentCoupon"
    />

    <GeneralConfirmationModal
      v-if="showDeleteCoupon"
      :title="`${dictionary.deleteModalTitle}: ${currentCoupon.label}`"
      :subtitle="`${dictionary.deleteModalSubtitle}: ${currentCoupon.label}`"
      @update:show="
        () => {
          showDeleteCoupon = false;
          resetCurrentCoupon();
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
import AdminCouponsTable from '../components/AdminCouponsTable.vue';
import GeneralCouponModal from '../components/GeneralCouponModal.vue';
import GeneralConfirmationModal from '../components/GeneralConfirmationModal.vue';
import { useCouponStore } from '@/stores/coupon';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminCoupons;

    const couponStore = useCouponStore();
    const { addCoupon, removeCoupon, editCoupon } = couponStore;
    const { isRequestOngoing, loadingCoupons } = storeToRefs(couponStore);

    const showAddCoupon = ref(false);
    const showDeleteCoupon = ref(false);

    const emptyCoupon = {
      label: '',
      discount_percentage: 0,
    };
    const currentCoupon = ref(emptyCoupon);

    const resetCurrentCoupon = () => {
      currentCoupon.value = emptyCoupon;
    };

    const openAddCouponModal = () => {
      resetCurrentCoupon();
      showAddCoupon.value = true;
    };

    const fetchEvent = async (fc, params, { isRemove, onRefused } = {}) => {
      const { message, status, stopped } = await fc(params);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });

        if (!isRemove) {
          showAddCoupon.value = false;
        } else {
          showDeleteCoupon.value = false;
        }

        return;
      }

      if (onRefused?.(message)) return;
      toast.error(message, {
        closeOnClick: true,
      });
    };

    const saveCouponEvent = async (coupon, onRefused) => {
      const fc = !coupon.id ? addCoupon : editCoupon;
      await fetchEvent(fc, coupon, { onRefused });
    };

    const editCouponEvent = (coupon) => {
      currentCoupon.value = {
        ...coupon,
      };
      showAddCoupon.value = true;
    };

    const removeCouponEvent = (coupon) => {
      currentCoupon.value = {
        ...coupon,
      };
      showDeleteCoupon.value = true;
    };

    const handleConfirmRemove = () => {
      if (!currentCoupon.value.id) return;
      fetchEvent(removeCoupon, currentCoupon.value, { isRemove: true });
    };

    return {
      dictionary: currentDictionary,
      openAddCouponModal,
      showAddCoupon,
      saveCouponEvent,
      currentCoupon,
      editCouponEvent,
      removeCouponEvent,
      showDeleteCoupon,
      handleConfirmRemove,
      resetCurrentCoupon,
      isRequestOngoing,
      loadingCoupons,
    };
  },
  components: {
    NFlex,
    NH2,
    Icon,
    PlusFilled,
    NButton,
    AdminCouponsTable,
    GeneralCouponModal,
    GeneralConfirmationModal,
    NSkeleton,
  },
});
</script>
