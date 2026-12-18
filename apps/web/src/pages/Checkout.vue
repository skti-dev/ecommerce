<template>
  <div class="ui-checkout-page">
    <h1 class="ui-checkout-title" v-text="dictionary.title"></h1>
    <GeneralFinalizationList
      v-if="cart && cart.length"
      :canEdit="false"
      :callback="toggleShowConfirmation"
    />
  </div>
  <template v-if="showConfirmation">
    <div class="ui-blocker fade-in"></div>
    <div class="ui-cart slide-in">
      <h2 class="ui-wishlist-title" v-text="dictionary.subtitle"></h2>
      <div class="ui-success-container">
        <div class="ui-success-content">
          <span class="ui-success-icon">
            <Icon :size="85" color="#18a058">
              <CheckCircle />
            </Icon>
          </span>
          <p v-text="dictionary.messageInfo1"></p>
        </div>
        <div class="ui-success-content">
          <p v-text="dictionary.messageInfo2"></p>
          <span class="ui-success-icon">
            <Icon :size="85" color="rgb(24 108 160)">
              <CreditCardFilled />
            </Icon>
          </span>
        </div>
        <div
          :class="`ui-product-expanded-prices ${
            theme === themes.light ? 'light' : 'dark'
          }`"
        >
          <p
            class="ui-text-end no-bold"
            v-if="totalDiscount !== 'Desconto total de R$'"
            v-text="`${totalDiscount}`"
          ></p>
          <p class="ui-text-end" v-text="`${formattedPrice}`"></p>
        </div>
      </div>
      <div class="ui-checkout-footer">
        <n-button
          strong
          primary
          type="error"
          @click="toggleShowConfirmation(false)"
          :disabled="isRequestOngoing || isRedirecting"
          :aria-label="`${dictionary.cancelButton}`"
        >
          {{ dictionary.cancelButton }}
        </n-button>
        <n-button
          strong
          primary
          type="success"
          @click="handleConfirm()"
          :disabled="isRequestOngoing || isRedirecting"
          :aria-label="`${dictionary.confirmButton}`"
        >
          {{ dictionary.confirmButton }}
        </n-button>
      </div>
    </div>
  </template>
  <GeneralFooter :hasCategories="false" />
</template>

<script>
import { useCartStore } from '@/stores/cart';
import { useDictionaryStore } from '@/stores/dictionary';
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { defineComponent, onMounted, onUnmounted, ref, watch } from 'vue';
import { Icon } from '@vicons/utils';
import { CheckCircle } from '@vicons/fa';
import { CreditCardFilled } from '@vicons/material';
import { useRouter } from 'vue-router';
import { NButton } from 'naive-ui';
import GeneralFinalizationList from '../components/GeneralFinalizationList.vue';
import GeneralFooter from '../components/GeneralFooter.vue';
import { useSuccessStore } from '@/stores/success';
import { useCouponStore } from '@/stores/coupon';
import { useOrderStore } from '@/stores/order';
import { toast } from 'vue3-toastify';

export default defineComponent({
  setup() {
    const router = useRouter();

    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.pages.Checkout;

    const cartStore = useCartStore();
    const { handleLastCartExit } = cartStore;
    const { cart } = storeToRefs(cartStore);

    const orderStore = useOrderStore();
    const { addOrder, fetchVerifyOrderNumberByCpf } = orderStore;
    const { setCurrentCoupon } = useCouponStore();
    const { isRequestOngoing } = storeToRefs(orderStore);

    const successStore = useSuccessStore();
    const { setOrder } = successStore;
    const formValue = ref(null);
    const coupon = ref(null);
    const freight = ref(false);
    const isRedirecting = ref(false);

    const totalDiscount = ref('');
    const formattedPrice = ref('');
    const showConfirmation = ref(false);
    const toggleShowConfirmation = (params) => {
      showConfirmation.value = params?.state || !showConfirmation.value;

      if (params.totalDiscount) totalDiscount.value = params.totalDiscount;
      if (params.formValue) formValue.value = params.formValue;
      if (params.coupon) coupon.value = params.coupon;
      if (params.freight) freight.value = params.freight;
      if (params.formattedPrice) formattedPrice.value = params.formattedPrice;
    };

    const handleConfirm = async () => {
      if (isRequestOngoing.value || isRedirecting.value) return;

      const order = {
        cart: cart.value.map(({ id, quantity }) => ({ id, quantity })),
        coupon: coupon.value?.label,
        freightId: freight.value.id,
        costumer: {
          name: formValue.value.name,
          email: formValue.value.email,
          // Só o +55 da máscara conta como vazio.
          phone: formValue.value.wppNumber.replace(/\D/g, '').length > 2
            ? formValue.value.wppNumber
            : '',
          cpf: formValue.value.cpf,
          address: {
            cep: formValue.value.address.cep,
            number: formValue.value.address.number,
            complement: formValue.value.address.complement,
            street: formValue.value.address.street,
            neighborhood: formValue.value.address.neighborhood,
            city: formValue.value.address.city,
            state: formValue.value.address.state,
          },
        },
      };

      const { message, status, stopped, data } = await addOrder(order);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });
        isRedirecting.value = true;
        const { data: created } = await fetchVerifyOrderNumberByCpf(
          order.costumer.cpf,
          data.orderNumber
        );

        setOrder(created);
        window.scrollTo(0, 0);
        document.body.style.overflow = 'auto';
        // Só esvazia depois de sair: carrinho vazio nesta página volta para a home.
        await router.push(`/success/${data.orderNumber}`);
        setCurrentCoupon({});
        cart.value = [];
        handleLastCartExit(true);
        return;
      }

      toast.error(message, {
        closeOnClick: true,
      });
    };

    const eventListenerController = ref(false);

    const unload = (e) => {
      const confirmationMessage = currentDictionary.unloadMessage;
      e.returnValue = confirmationMessage;
      return confirmationMessage;
    };

    onMounted(() => {
      if (!cart.value.length) {
        router.push('/');
        return;
      }

      eventListenerController.value = true;
      window.addEventListener('beforeunload', unload);
    });

    onUnmounted(() => {
      if (!eventListenerController.value) return;
      window.removeEventListener('beforeunload', unload);
    });

    watch(cart, () => {
      if (!cart.value.length && !isRedirecting.value) router.push('/');
    });

    watch(showConfirmation, () => {
      document.body.style.overflow = showConfirmation.value ? 'hidden' : 'auto';
    });

    return {
      cart,
      toggleShowConfirmation,
      showConfirmation,
      totalDiscount,
      formattedPrice,
      themes,
      theme,
      dictionary: currentDictionary,
      handleConfirm,
      coupon,
      isRequestOngoing,
      isRedirecting,
    };
  },
  components: {
    NButton,
    GeneralFinalizationList,
    CheckCircle,
    Icon,
    CreditCardFilled,
    GeneralFooter,
  },
});
</script>
