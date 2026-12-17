<template v-if="cart.length">
  <h2
    class="ui-checkout-products-title"
    v-if="!canEdit"
    v-text="
      `${dictionary.yourProductsLabel} ${dictionary.start}${totalProducts}${dictionary.end}`
    "
  ></h2>
  <div :class="`ui-cart-content flex-start ${!canEdit ? 'overflow-diff' : ''}`">
    <GeneralSmallProduct :items="cart" :canEdit="canEdit" />
  </div>
  <n-button
    v-if="isDisabled"
    secondary
    type="error"
    style="
      margin: 10px 10px 0 10px;
      width: calc(100% - 20px);
      white-space: normal;
      height: auto;
      padding: 14px;
    "
    @click="handleMinClick()"
  >
    🔴 Compra mínima de R$ 5,00 | Frete não incluso
  </n-button>
  <n-button
    v-if="canEdit"
    secondary
    type="info"
    style="
      margin: 10px 10px 0 10px;
      width: calc(100% - 20px);
      white-space: normal;
      height: auto;
      padding: 14px;
    "
  >
    Próximos passos: frete, informações para completar o pedido e pagamento.
  </n-button>

  <div class="ui-price" v-if="!canEdit">
    <form-wizard
      nextButtonText="Continuar"
      backButtonText="Voltar"
      finishButtonText="Finalizar"
      stepSize="xs"
      style="width: 100%"
      @on-complete="onComplete"
    >
      <tab-content title="Frete" :beforeChange="validateFreightStep">
        <GeneralFreight
          :initialCep="initialCep"
          @update:userGoGetIt="userGoGetItUpdate"
          @update:cep="formCepUpdate"
        />
        <n-form
          :model="formValue"
          :rules="rules"
          :size="size"
          v-if="!userGoGetIt"
          style="width: 100%"
        >
          <h3 v-text="'Endereço de entrega'" style="margin: 0"></h3>
          <n-form-item :label="'CEP'">
            <n-input
              v-model:value="formValue.address.cep"
              :placeholder="'CEP'"
              v-mask="'#####-###'"
            ></n-input>
          </n-form-item>
          <n-flex>
            <n-form-item :label="'Cidade'" style="flex: 1">
              <n-input
                v-model:value="formValue.address.city"
                :placeholder="'Cidade'"
                :disabled="isLoadingCep || !isCepValid"
              ></n-input>
            </n-form-item>
            <n-form-item :label="'Estado'">
              <n-input
                v-model:value="formValue.address.state"
                :placeholder="'Estado'"
                :disabled="isLoadingCep || !isCepValid"
              ></n-input>
            </n-form-item>
          </n-flex>
          <n-flex>
            <n-form-item :label="'Endereço'" style="flex: 1">
              <n-input
                v-model:value="formValue.address.street"
                :placeholder="'Endereço'"
                :disabled="isLoadingCep || !isCepValid"
              ></n-input>
            </n-form-item>
            <n-form-item :label="'Número'">
              <n-input
                v-model:value="formValue.address.number"
                :placeholder="'Número'"
                :disabled="isLoadingCep || !isCepValid"
                ref="addressNumberInput"
              ></n-input>
            </n-form-item>
          </n-flex>
          <n-form-item :label="'Complemento'" style="flex: 1">
            <n-input
              v-model:value="formValue.address.complement"
              :placeholder="'Complemento'"
              :disabled="isLoadingCep || !isCepValid"
            ></n-input>
          </n-form-item>
          <n-form-item :label="'Bairro'">
            <n-input
              v-model:value="formValue.address.neighborhood"
              :placeholder="'Bairro'"
              :disabled="isLoadingCep || !isCepValid"
            ></n-input>
          </n-form-item>
          <n-switch @click="toggleIsAddressSaved" :value="isAddressSaved" />
          <n-button text style="margin-left: 10px" @click="toggleIsAddressSaved"
            >Salvar endereço</n-button
          >
        </n-form>
      </tab-content>
      <tab-content title="Informações" :beforeChange="validateInfoStep">
        <div class="ui-form-checkout">
          <n-form :model="formValue" :rules="rules" :size="size">
            <n-form-item :label="dictionary.labelName" path="name">
              <n-input
                v-model:value="formValue.name"
                :placeholder="`${dictionary.labelInit} ${dictionary.labelName.toLowerCase()}`"
              />
            </n-form-item>
            <n-form-item :label="dictionary.labelEmail" path="email">
              <n-input
                v-model:value="formValue.email"
                type="email"
                :placeholder="`${dictionary.labelInit} ${dictionary.labelEmail.toLowerCase()}`"
              />
            </n-form-item>
            <n-form-item :label="dictionary.labelCPF" path="cpf">
              <n-input
                v-model:value="formValue.cpf"
                :placeholder="`${dictionary.labelInit} ${dictionary.labelCPF}`"
                v-mask="'###.###.###-##'"
              />
            </n-form-item>
            <n-form-item :label="dictionary.labelPhone" path="wppNumber">
              <n-input
                v-model:value="formValue.wppNumber"
                :placeholder="`${dictionary.labelInit} ${dictionary.labelPhone.toLowerCase()}`"
                type="phone"
                v-mask="'+55 (##) #####-####'"
              />
            </n-form-item>
          </n-form>
        </div>
      </tab-content>
      <tab-content title="Cupom de desconto">
        <div class="ui-frete">
          <n-input
            v-model:value="coupon"
            type="text"
            :placeholder="dictionary.couponPlaceholder"
            @keydown.enter="validateCoupon()"
          />
          <n-button
            :aria-label="`Validar cupom`"
            primary
            strong
            :disabled="!coupon"
            @click="validateCoupon()"
          >
            <Icon>
              <DiscountRound :size="20" />
            </Icon>
            <span class="ui-label-button" v-text="'Validar'"></span>
          </n-button>
        </div>
      </tab-content>
      <tab-content title="Pagamento">
        <h2>Pagamento por Pix</h2>
        <p>O QR Code aparece logo depois de você confirmar o pedido.</p>
      </tab-content>
    </form-wizard>
  </div>
  <div :class="`ui-price-totals ${theme === themes.light ? 'light' : 'dark'}`">
    <p
      class="ui-price-text"
      v-if="totalDiscount"
      v-text="
        `${dictionary.totalDiscount} ${dictionary.currency}${totalDiscount}`
      "
    ></p>
    <p
      class="ui-price-title"
      v-text="`${dictionary.total} ${dictionary.currency}${totalPrice}`"
    ></p>
  </div>
  <n-button
    v-if="canEdit"
    strong
    type="success"
    class="ui-cart-bottom-button"
    @click="validateOpenCheckout()"
    :aria-label="`${dictionary.nextStepTitle}`"
    :disabled="isDisabled"
  >
    <Icon>
      <BagCheckOutline :size="14" />
    </Icon>
    {{ dictionary.nextStepTitle }}
  </n-button>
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
import { defineComponent, computed, ref, watch, nextTick } from 'vue';
import { storeToRefs } from 'pinia';
import { Icon } from '@vicons/utils';
import {
  NButton,
  NInput,
  NForm,
  NFormItem,
  NP,
  NFlex,
  NSwitch,
} from 'naive-ui';
import { FormWizard, TabContent } from 'vue3-form-wizard';
import 'vue3-form-wizard/dist/style.css';
import { BagCheckOutline } from '@vicons/ionicons5';
import { DiscountRound } from '@vicons/material';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCartStore } from '@/stores/cart';
import { toast } from 'vue3-toastify';
import { useThemeStore } from '@/stores/theme';
import GeneralSmallProduct from './GeneralSmallProduct.vue';
import GeneralFreight from './GeneralFreight.vue';
import { useCouponStore } from '@/stores/coupon';
import { useRouter } from 'vue-router';
import { useInformationStore } from '@/stores/information';
import { addCurrencyMask, validateCep } from '@/constants/utils';
import { useFreightStore } from '@/stores/freight';

export default defineComponent({
  props: {
    canEdit: Boolean,
    callback: Function,
    initialCep: String,
  },
  setup(props) {
    const router = useRouter();

    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.GeneralCart;

    const cartStore = useCartStore();
    const { openCheckout, toggleShowCart } = cartStore;
    const { cart } = storeToRefs(cartStore);

    const couponStore = useCouponStore();
    const { setCurrentCoupon, checkCoupon } = couponStore;
    const { currentCoupon } = storeToRefs(couponStore);

    const informationStore = useInformationStore();
    const { openDeliveryAddressOnMaps } = informationStore;
    const { addressDeliveryStr, information } = storeToRefs(informationStore);

    const freightStore = useFreightStore();
    const { calculateFreight, userGoGetItFreight } = freightStore;
    const { selectedFreight, userGoGetIt } = storeToRefs(freightStore);

    const isLoadingCep = ref(false);
    const isCepValid = ref(false);
    const addressNumberInput = ref(null);

    const isAddressSaved = ref(false);

    const isValidCoupon = ref(currentCoupon?.value?.label || false);

    const toggleIsAddressSaved = () => {
      isAddressSaved.value = !isAddressSaved.value;

      if (isAddressSaved.value) {
        localStorage.setItem(
          'address',
          JSON.stringify(formValue.value.address)
        );
      } else {
        localStorage.removeItem('address');
      }
    };

    const couponRate = computed(() =>
      isValidCoupon.value
        ? (currentCoupon.value?.discount_percentage || 0) / 100
        : 0
    );

    // Só para exibição: quem decide o valor cobrado é o servidor.
    const round = (value) => Math.round(value * 100) / 100;
    const productsValue = computed(() =>
      round(
        cart.value.reduce(
          (sum, item) =>
            sum +
            round(item.price * (1 - (item.discount_percentage || 0) / 100)) *
              item.quantity,
          0
        )
      )
    );
    const productsTotal = computed(
      () =>
        productsValue.value - round(productsValue.value * couponRate.value)
    );

    const totalPrice = computed(() =>
      addCurrencyMask(
        productsTotal.value + Number(selectedFreight.value?.price || 0)
      )
    );

    const totalDiscount = computed(() => {
      const rawTotal = cart.value.reduce(
        (accum, item) => accum + parseFloat(item.price) * item.quantity,
        0
      );

      return addCurrencyMask(round(rawTotal - productsTotal.value));
    });

    const totalProducts = computed(() =>
      cart.value.reduce((accum, item) => accum + (1 ? 1 * item.quantity : 0), 0)
    );

    const coupon = ref(currentCoupon?.value?.label || '');

    const formValue = ref({
      name: '',
      email: '',
      wppNumber: '',
      cpf: '',
      userGoGetIt: false,
      address: {
        cep: '',
        city: '',
        state: '',
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
      },
    });

    const hasFormError = ref({
      phone: true,
      name: true,
      cpf: true,
      email: true,
      userGoGetIt: false,
      address: {
        street: false,
        number: false,
        complement: false,
        neighborhood: false,
        city: false,
        state: false,
        cep: false,
      },
    });

    const validateCoupon = async () => {
      const label = coupon.value?.trim();
      if (!label || label === currentCoupon?.value?.label) return;
      try {
        setCurrentCoupon(await checkCoupon(label));
        isValidCoupon.value = true;
        toast.success('Cupom adicionado com sucesso');
      } catch (err) {
        isValidCoupon.value = false;
        setCurrentCoupon({});
        toast.error(err.message || 'Cupom inválido');
      }
    };

    const handleError = () => {
      const inputElements = document.querySelectorAll(
        '.n-form .n-input__input-el'
      );
      let hasFocused = false;
      inputElements.forEach((input) => {
        if (hasFocused) return;
        if (
          !input.value ||
          input.parentElement.parentElement.parentElement.classList.contains(
            'n-input--error-status'
          )
        ) {
          input.focus();
          hasFocused = true;
        }
      });

      toast.error(currentDictionary.invalidFormData, {
        closeOnClick: true,
      });
    };

    const verifyFormIsValid = () => {
      try {
        if (
          !formValue.value.name?.trim() ||
          /[0-9]/g.test(formValue.value.name) ||
          formValue.value.name?.split(' ').length < 2
        ) {
          hasFormError.value.name = true;
          throw new Error('Nome inválido');
        }
        if (!formValue.value.email?.trim()) {
          hasFormError.value.email = true;
          throw new Error('Email inválido');
        }
        if (!formValue.value.cpf?.trim()) {
          hasFormError.value.cpf = true;
          throw new Error('CPF inválido');
        }
        if (!formValue.value.wppNumber?.trim()) {
          hasFormError.value.phone = true;
          throw new Error('Telefone inválido');
        }

        return true;
      } catch (err) {
        console.error('Error invalid form: ', err);
        handleError();
        return false;
      }
    };

    const confirmOrder = () => {
      const hasError = !verifyFormIsValid();
      if (hasError) return;

      if (props.callback) {
        const data = {
          state: true,
          totalDiscount: `${currentDictionary.totalDiscount} ${currentDictionary.currency}${totalDiscount.value}`,
          formattedPrice: `${currentDictionary.total} ${currentDictionary.currency}${totalPrice.value}`,
          totalPrice: totalPrice.value,
          formValue: formValue.value,
          coupon: currentCoupon.value,
        };

        if (selectedFreight.value) {
          data.freight = {
            id: selectedFreight.value.id,
            name: selectedFreight.value.name,
            price: selectedFreight.value.price,
            delivery_range: selectedFreight.value.delivery_range,
          };
        }

        if (userGoGetIt.value) {
          data.freight = userGoGetItFreight;
        }

        props.callback(data);
      }
    };

    const isDisabled = computed(() => productsTotal.value < 5);

    const handleMinClick = () => {
      if (router.currentRoute.value.path != '/') return router.push('/');
      toggleShowCart(false);
    };

    const formCepUpdate = (value) => {
      formValue.value.address.cep = value;
    };

    const userGoGetItUpdate = (value) => {
      formValue.value.userGoGetIt = value;

      if (formValue.value.address.cep) {
        formValue.value.address.cep = '';
        formValue.value.address.city = '';
        formValue.value.address.state = '';
        formValue.value.address.street = '';
        formValue.value.address.number = '';
        formValue.value.address.complement = '';
        formValue.value.address.neighborhood = '';
      }
    };

    const handleMask = (price) => {
      return addCurrencyMask(price);
    };

    const validateOpenCheckout = () => {
      if (props.canEdit) return openCheckout();

      const hasError = verifyFormIsValid();
      if (hasError) return;

      const hasDeliveryError =
        !formValue.value.userGoGetIt && !formValue.value.address.cep;
      if (hasDeliveryError) {
        toast.error('Selecione um frete ou retirada no local', {
          closeOnClick: true,
        });
        return;
      }

      const hasFreightError =
        formValue.value.address.cep &&
        !formValue.value.address.number &&
        !formValue.value.address.complement;

      if (hasFreightError) {
        toast.error('Preencha o número e/ou complemento do endereço', {
          closeOnClick: true,
        });
        return;
      }

      openCheckout();
    };

    watch(
      () => formValue.value.address.cep,
      async () => {
        if (isLoadingCep.value) return;
        isLoadingCep.value = true;

        const resetFormAddress = () => {
          formValue.value.address.street = '';
          formValue.value.address.neighborhood = '';
          formValue.value.address.city = '';
          formValue.value.address.state = '';
          formValue.value.address.number = '';
          formValue.value.address.complement = '';
        };

        if (!validateCep(formValue.value.address.cep)) {
          resetFormAddress();
          isLoadingCep.value = false;
          isCepValid.value = false;
          return;
        }

        isCepValid.value = true;
        const cep = formValue.value.address.cep;
        let hasError = false;
        try {
          const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data = await response.json();
          if (data.erro) throw new Error('Invalid CEP');
          formValue.value.address.street = data.logradouro;
          formValue.value.address.neighborhood = data.bairro;
          formValue.value.address.city = data.localidade;
          formValue.value.address.state = data.uf;
          nextTick(() => addressNumberInput.value?.focus());

          if (props.canEdit) return;
          if (!selectedFreight.value && !formValue.value.userGoGetIt)
            calculateFreight(cep);
        } catch (err) {
          console.error('Error validating CEP: ', err);
          toast.error(err.message || err);
          resetFormAddress();
          hasError = true;
        } finally {
          isLoadingCep.value = false;
          if (hasError) isCepValid.value = false;
          if (isAddressSaved.value)
            localStorage.setItem(
              'address',
              JSON.stringify(formValue.value.address)
            );
        }
      }
    );

    watch(
      () => userGoGetIt.value,
      () => {
        const hasAddress = localStorage.getItem('address');
        if (hasAddress) {
          const rawValue = {
            cep: '',
            city: '',
            state: '',
            street: '',
            number: '',
            complement: '',
            neighborhood: '',
          };
          try {
            formValue.value.address = {
              ...rawValue,
              ...JSON.parse(hasAddress),
            };
            isAddressSaved.value = true;
          } catch (err) {
            formValue.value.address = rawValue;

            isAddressSaved.value = false;
            console.error('Error getting address from local storage: ', err);
          }
        }
      },
      { immediate: true }
    );

    const validateFreightStep = () => {
      if (formValue.value.userGoGetIt) return true;

      if (!selectedFreight.value) {
        toast.error('Selecione um frete ou retirada no local', {
          closeOnClick: true,
        });
        return false;
      }

      const { street, city, number } = formValue.value.address;
      if (!userGoGetIt.value && (!street || !city || !number)) {
        toast.error('Preencha o endereço de entrega com número', {
          closeOnClick: true,
        });
        return false;
      }

      return true;
    };

    const validateInfoStep = () => {
      return verifyFormIsValid();
    };

    const onComplete = () => {
      confirmOrder();
    };

    return {
      onComplete,
      validateInfoStep,
      validateFreightStep,
      handleMask,
      addressDeliveryStr,
      userGoGetItUpdate,
      userGoGetIt,
      openDeliveryAddressOnMaps,
      validateCoupon,
      dictionary: currentDictionary,
      isDisabled,
      coupon,
      totalDiscount,
      totalPrice,
      validateOpenCheckout,
      cart,
      confirmOrder,
      addCurrencyMask,
      size: 'medium',
      formValue,
      themes,
      theme,
      totalProducts,
      handleMinClick,
      addressNumberInput,
      isCepValid,
      isLoadingCep,
      isAddressSaved,
      toggleIsAddressSaved,
      information,
      formCepUpdate,
      rules: {
        cpf: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator(_rule, value) {
            if (!value || !value.trim()) {
              hasFormError.value.cpf = true;
              return false;
            }
            let sum = 0;
            let remainder;

            const cleanedCPF = String(value).replace(/[^\d]/g, '');

            if (cleanedCPF.length !== 11) {
              hasFormError.value.cpf = true;
              return false;
            }

            if (
              [
                '00000000000',
                '11111111111',
                '22222222222',
                '33333333333',
                '44444444444',
                '55555555555',
                '66666666666',
                '77777777777',
                '88888888888',
                '99999999999',
              ].includes(cleanedCPF)
            ) {
              hasFormError.value.cpf = true;
              return false;
            }

            for (let i = 1; i <= 9; i++) {
              sum += parseInt(cleanedCPF.substring(i - 1, i)) * (11 - i);
            }

            remainder = (sum * 10) % 11;

            if (remainder === 10 || remainder === 11) remainder = 0;

            if (remainder !== parseInt(cleanedCPF.substring(9, 10))) {
              hasFormError.value.cpf = true;
              return false;
            }

            sum = 0;

            for (let i = 1; i <= 10; i++) {
              sum += parseInt(cleanedCPF.substring(i - 1, i)) * (12 - i);
            }

            remainder = (sum * 10) % 11;

            if (remainder === 10 || remainder === 11) remainder = 0;

            if (remainder !== parseInt(cleanedCPF.substring(10, 11))) {
              hasFormError.value.cpf = true;
              return false;
            }

            hasFormError.value.cpf = false;
            return true;
          },
        },
        name: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator(_rule, value) {
            if (!value || !value.trim()) {
              hasFormError.value.name = true;
              return false;
            }
            if (/[0-9]/g.test(value)) {
              hasFormError.value.name = true;
              return false;
            }
            const regex =
              /\b[A-Za-zÀ-ú][A-Za-zÀ-ú]+,?\s[A-Za-zÀ-ú][A-Za-zÀ-ú]{2,19}\b/gi;
            const isValid = regex.test(value);
            hasFormError.value.name = !isValid;
            return isValid;
          },
        },
        email: {
          required: true,
          validator(_rule, value) {
            if (!value || !value.trim('')) {
              hasFormError.value.email = true;
              return false;
            }
            const regex =
              /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            const isValid = !!String(value).toLowerCase().match(regex)?.length;
            hasFormError.value.email = !isValid;
            return isValid;
          },
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        wppNumber: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator(_rule, value) {
            if (!value || !value.trim('')) {
              hasFormError.value.phone = true;
              return false;
            }
            const regex =
              /^(?:(?:\+|00)?(55)\s?)?(?:\(?([1-9][0-9])\)?\s?)?(?:((?:9\d|[2-9])\d{3})\-?(\d{4}))$/;
            const isValid = regex.test(value);
            hasFormError.value.phone = !isValid;
            return isValid;
          },
        },
        address: {
          street: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
          number: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
          complement: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
          neighborhood: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
          city: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
          state: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
          cep: {
            required: false,
            message: currentDictionary.invalidField,
            trigger: ['blur'],
          },
        },
      },
    };
  },
  components: {
    FormWizard,
    TabContent,
    DiscountRound,
    NInput,
    NButton,
    Icon,
    BagCheckOutline,
    NForm,
    NFormItem,
    GeneralSmallProduct,
    NP,
    NFlex,
    NSwitch,
    GeneralFreight,
  },
});
</script>
