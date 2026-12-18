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
    <template #icon>
      <Icon><AlertCircleOutline /></Icon>
    </template>
    Compra mínima de R$ 5,00 | Frete não incluso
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
      ref="wizardRef"
      nextButtonText="Continuar"
      backButtonText="Voltar"
      finishButtonText="Finalizar"
      stepSize="xs"
      style="width: 100%"
      @on-complete="onComplete"
    >
      <tab-content title="Frete" :beforeChange="validateFreightStep">
        <n-form
          ref="freightFormRef"
          class="ui-form-freight"
          :model="freightModel"
          :rules="freightRules"
          size="large"
          @submit.prevent
          @keyup.stop
        >
          <GeneralFreight
            v-model:cep="formValue.address.cep"
            :loading="isLoadingCep"
            @calculate="handleCalculate"
          />
          <template v-if="!userGoGetIt && hasShipping">
            <h3 class="ui-address-title">Endereço de entrega</h3>
            <p v-if="!isCepValid" class="ui-address-hint">
              {{
                isLoadingCep
                  ? 'Buscando o endereço...'
                  : 'Informe o CEP acima para preencher o endereço.'
              }}
            </p>
            <div class="ui-address-grid">
              <n-form-item
                label="Endereço"
                path="address.street"
                :label-props="{ for: 'address-street' }"
              >
                <n-input
                  v-model:value="formValue.address.street"
                  placeholder="Rua, avenida..."
                  :disabled="!isCepValid"
                  :input-props="{
                    id: 'address-street',
                    autocomplete: 'address-line1',
                  }"
                />
              </n-form-item>
              <n-form-item
                label="Número"
                path="address.number"
                :label-props="{ for: 'address-number' }"
              >
                <n-input
                  v-model:value="formValue.address.number"
                  placeholder="Ex.: 120"
                  :disabled="!isCepValid"
                  :input-props="{ id: 'address-number' }"
                />
              </n-form-item>
              <n-form-item
                label="Complemento (opcional)"
                :label-props="{ for: 'address-complement' }"
                class="ui-address-wide"
              >
                <n-input
                  v-model:value="formValue.address.complement"
                  placeholder="Apartamento, bloco, referência"
                  :disabled="!isCepValid"
                  :input-props="{
                    id: 'address-complement',
                    autocomplete: 'address-line2',
                  }"
                />
              </n-form-item>
              <n-form-item
                label="Bairro"
                :label-props="{ for: 'address-neighborhood' }"
                class="ui-address-wide"
              >
                <n-input
                  v-model:value="formValue.address.neighborhood"
                  placeholder="Bairro"
                  :disabled="!isCepValid"
                  :input-props="{
                    id: 'address-neighborhood',
                    autocomplete: 'address-level3',
                  }"
                />
              </n-form-item>
              <n-form-item
                label="Cidade"
                path="address.city"
                :label-props="{ for: 'address-city' }"
              >
                <n-input
                  v-model:value="formValue.address.city"
                  placeholder="Cidade"
                  :disabled="!isCepValid"
                  :input-props="{
                    id: 'address-city',
                    autocomplete: 'address-level2',
                  }"
                />
              </n-form-item>
              <n-form-item
                label="Estado"
                :label-props="{ for: 'address-state' }"
              >
                <n-input
                  v-model:value="formValue.address.state"
                  placeholder="UF"
                  :disabled="!isCepValid"
                  :input-props="{
                    id: 'address-state',
                    autocomplete: 'address-level1',
                  }"
                />
              </n-form-item>
            </div>
            <div class="ui-save-address">
              <n-switch
                v-model:value="isAddressSaved"
                aria-labelledby="save-address-label"
              />
              <span
                id="save-address-label"
                @click="isAddressSaved = !isAddressSaved"
                >Salvar endereço neste navegador</span
              >
            </div>
          </template>
        </n-form>
      </tab-content>
      <tab-content title="Informações" :beforeChange="validateInfoStep">
        <div class="ui-form-checkout">
          <n-form
            ref="infoFormRef"
            class="ui-form-info"
            :model="formValue"
            :rules="infoRules"
            size="large"
            @submit.prevent
            @keyup.stop
          >
            <n-form-item
              :label="dictionary.labelName"
              path="name"
              :label-props="{ for: 'info-name' }"
            >
              <div class="ui-generate-row">
                <n-input
                  v-model:value="formValue.name"
                  placeholder="Ex.: Maria da Silva"
                  :input-props="{ id: 'info-name', autocomplete: 'name' }"
                />
                <n-button
                  v-if="canGenerate"
                  size="large"
                  secondary
                  aria-label="Gerar nome de teste"
                  @click="generate('name')"
                >
                  Gerar
                </n-button>
              </div>
            </n-form-item>
            <n-form-item
              :label="dictionary.labelEmail"
              path="email"
              :label-props="{ for: 'info-email' }"
            >
              <div class="ui-generate-row">
                <n-input
                  v-model:value="formValue.email"
                  placeholder="nome@exemplo.com"
                  :input-props="{
                    id: 'info-email',
                    type: 'email',
                    autocomplete: 'email',
                  }"
                />
                <n-button
                  v-if="canGenerate"
                  size="large"
                  secondary
                  aria-label="Gerar e-mail de teste"
                  @click="generate('email')"
                >
                  Gerar
                </n-button>
              </div>
            </n-form-item>
            <n-form-item
              :label="dictionary.labelCPF"
              path="cpf"
              :label-props="{ for: 'info-cpf' }"
            >
              <div class="ui-generate-row">
                <n-input
                  v-model:value="formValue.cpf"
                  placeholder="000.000.000-00"
                  :input-props="{ id: 'info-cpf', inputmode: 'numeric' }"
                  v-mask="'###.###.###-##'"
                />
                <n-button
                  v-if="canGenerate"
                  size="large"
                  secondary
                  aria-label="Gerar CPF de teste"
                  @click="generate('cpf')"
                >
                  Gerar
                </n-button>
              </div>
            </n-form-item>
            <n-form-item
              :label="dictionary.labelPhone"
              path="wppNumber"
              :label-props="{ for: 'info-phone' }"
            >
              <n-input
                v-model:value="formValue.wppNumber"
                placeholder="+55 (11) 99999-9999"
                :input-props="{
                  id: 'info-phone',
                  type: 'tel',
                  autocomplete: 'tel',
                }"
                v-mask="'+55 (##) #####-####'"
              />
            </n-form-item>
          </n-form>
        </div>
      </tab-content>
      <tab-content title="Cupom" :beforeChange="validateCouponStep">
        <n-form-item
          label="Cupom de desconto (opcional)"
          size="large"
          :label-props="{ for: 'coupon' }"
          :validation-status="couponFeedback.status"
          :feedback="couponFeedback.message"
          class="ui-coupon"
          @keyup.stop
        >
          <div class="ui-coupon-row">
            <n-input
              ref="couponInput"
              v-model:value="coupon"
              :placeholder="dictionary.couponPlaceholder"
              :input-props="{ id: 'coupon', autocomplete: 'off' }"
              @keydown.enter="validateCoupon()"
            />
            <n-button
              v-if="isCouponApplied"
              size="large"
              @click="removeCoupon()"
            >
              Remover
            </n-button>
            <n-button
              v-else
              size="large"
              :loading="isCouponLoading"
              @click="validateCoupon()"
            >
              <template #icon>
                <Icon><DiscountRound /></Icon>
              </template>
              Validar
            </n-button>
          </div>
        </n-form-item>
        <div v-if="availableCoupons.length" class="ui-coupon-list">
          <p id="coupon-list-label">Cupons desta loja de teste:</p>
          <ul aria-labelledby="coupon-list-label">
            <li v-for="item in availableCoupons" :key="item.label">
              <n-button
                size="small"
                secondary
                :type="
                  currentCoupon?.label === item.label ? 'primary' : 'default'
                "
                @click="pickCoupon(item.label)"
              >
                {{ item.label }} · {{ item.discount_percentage }}%
              </n-button>
            </li>
          </ul>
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
    @click="openCheckout()"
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

.ui-form-freight {
  width: 100%;
}

.ui-address-title {
  margin: 8px 0 12px;
}

.ui-address-hint {
  margin: -6px 0 12px;
  font-size: 14px;
  opacity: 0.75;
}

.ui-address-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 150px);
  align-items: start;
  gap: 4px 20px;
}

.ui-address-grid > :nth-child(1),
.ui-address-grid > :nth-child(5) {
  grid-column: 1 / 3;
}

.ui-address-grid > :nth-child(4) {
  grid-column: 2 / 4;
}

.ui-save-address {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 4px 0 10px;
}

.ui-save-address span {
  cursor: pointer;
}

.ui-coupon {
  margin-bottom: 12px;
}

.ui-coupon :deep(.n-form-item-feedback--success) {
  color: var(--primary-color);
}

.ui-coupon-row {
  display: flex;
  gap: 10px;
  width: 100%;
}

.ui-coupon-row .n-input {
  flex: 1;
  min-width: 0;
}

.ui-generate-row {
  display: flex;
  gap: 10px;
  width: 100%;
}

.ui-generate-row .n-input {
  flex: 1;
  min-width: 0;
}

.ui-coupon-list {
  margin: -4px 0 16px;
}

.ui-coupon-list p {
  margin: 0 0 8px;
  font-size: 14px;
  opacity: 0.75;
}

.ui-coupon-list ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ui-form-freight :deep(.n-form-item-feedback-wrapper) {
  padding-bottom: 8px;
}

@media (max-width: 600px) {
  .ui-address-grid {
    grid-template-columns: minmax(0, 1fr) 128px;
    column-gap: 12px;
  }

  .ui-address-grid > :nth-child(n) {
    grid-column: auto;
  }

  .ui-address-grid > .ui-address-wide:nth-child(n) {
    grid-column: 1 / -1;
  }
}
</style>

<script>
import { defineComponent, computed, ref, watch, nextTick } from 'vue';
import { storeToRefs } from 'pinia';
import { Icon } from '@vicons/utils';
import { NButton, NInput, NForm, NFormItem, NSwitch } from 'naive-ui';
import { FormWizard, TabContent } from 'vue3-form-wizard';
import 'vue3-form-wizard/dist/style.css';
import { AlertCircleOutline, BagCheckOutline } from '@vicons/ionicons5';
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
import { addCurrencyMask } from '@/constants/utils';
import { useFreightStore } from '@/stores/freight';
import { useFormValidation } from '@/composables/useFormValidation';
import { useDemoStore } from '@/stores/demo';
import { generateCpf, generateEmail, generateName } from '@/constants/testData';
import { API_URL } from '@/constants/variables';
import {
  cep,
  cpf,
  email,
  filled,
  fullName,
  phone,
} from '@/constants/validators';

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
    const { information } = storeToRefs(informationStore);

    const freightStore = useFreightStore();
    const {
      calculateFreight,
      resetFreight,
      toggleUserGoGetIt,
      userGoGetItFreight,
    } = freightStore;
    const {
      selectedFreight,
      userGoGetIt,
      freightList,
      freightError,
      isFreightLoading,
    } = storeToRefs(freightStore);

    const wizardRef = ref(null);

    const isLoadingCep = ref(false);
    const isCepValid = ref(false);
    const isCepNotFound = ref(false);

    const isAddressSaved = ref(false);

    const couponRate = computed(
      () => (currentCoupon.value?.discount_percentage || 0) / 100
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
      () => productsValue.value - round(productsValue.value * couponRate.value)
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

    const {
      formRef: infoFormRef,
      rules: infoRules,
      validate: validateInfoStep,
      revalidate: revalidateInfo,
    } = useFormValidation(
      { name: fullName, email, cpf, wppNumber: phone },
      { optional: ['wppNumber'] }
    );

    // Botões "Gerar" só em desenvolvimento ou na loja de demonstração.
    const { demo } = storeToRefs(useDemoStore());
    const canGenerate = computed(
      () => import.meta.env.DEV || !!demo.value.enabled
    );

    const generate = async (field) => {
      const values = formValue.value;
      if (field === 'cpf') values.cpf = generateCpf();
      if (field === 'name') values.name = generateName();
      if (field === 'email')
        values.email = generateEmail(
          fullName(values.name) ? undefined : values.name
        );
      await nextTick();
      revalidateInfo();
    };

    // A API só devolve a lista numa loja de teste; numa loja real vem vazia.
    const availableCoupons = ref([]);
    if (!props.canEdit)
      fetch(`${API_URL}/coupons/available`)
        .then((res) => (res.ok ? res.json() : []))
        .then((list) => (availableCoupons.value = list))
        .catch(() => {});

    const couponInput = ref(null);
    const couponError = ref('');
    const isCouponLoading = ref(false);
    const typedCoupon = computed(() => coupon.value?.trim() || '');

    const isCouponApplied = computed(
      () =>
        !!currentCoupon.value?.label &&
        typedCoupon.value === currentCoupon.value.label
    );

    const couponFeedback = computed(() => {
      if (couponError.value)
        return { status: 'error', message: couponError.value };
      const { label, discount_percentage } = currentCoupon.value || {};
      if (!label) return {};
      return {
        status: 'success',
        message: `Cupom ${label} aplicado: ${discount_percentage}% de desconto nos produtos`,
      };
    });

    watch(coupon, () => {
      couponError.value = '';
    });

    const failCoupon = (message) => {
      couponError.value = message;
      couponInput.value?.focus();
      return false;
    };

    const validateCoupon = async () => {
      const label = typedCoupon.value;
      if (!label) return failCoupon('Digite o código do cupom');
      if (isCouponApplied.value) return true;
      if (isCouponLoading.value) return false;

      isCouponLoading.value = true;
      try {
        setCurrentCoupon(await checkCoupon(label));
        couponError.value = '';
        return true;
      } catch (err) {
        if (!err.rejected) {
          console.error('Error check coupon: ', err);
          toast.error('Não foi possível validar o cupom. Tente de novo');
          return false;
        }
        setCurrentCoupon({});
        return failCoupon(err.message || 'Cupom inválido');
      } finally {
        isCouponLoading.value = false;
      }
    };

    const removeCoupon = () => {
      setCurrentCoupon({});
      coupon.value = '';
      couponInput.value?.focus();
    };

    const pickCoupon = (label) => {
      coupon.value = label;
      validateCoupon();
    };

    // Código digitado e não validado não passa em silêncio sem o desconto.
    const validateCouponStep = () => !typedCoupon.value || validateCoupon();

    const confirmOrder = async () => {
      // Mudar o carrinho durante a compra desfaz a escolha do frete.
      if (!selectedFreight.value) {
        wizardRef.value.navigateToTab(0);
        await nextTick();
        await validateFreightStep();
        return;
      }
      if (!(await validateInfoStep())) return;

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

    const handleMask = (price) => {
      return addCurrencyMask(price);
    };

    const hasShipping = computed(
      () => information.value?.delivery?.hasShipping !== false
    );

    const freightModel = computed(() => ({
      address: formValue.value.address,
      freightId: selectedFreight.value?.id,
    }));

    // Campos ainda bloqueados não cobram nada: o aviso fica só no CEP.
    const whenCepIsValid = (validator) => (value) =>
      isCepValid.value ? validator(value) : '';

    const validateCepField = (value) => {
      const message = cep(value);
      if (message) return message;
      if (isCepNotFound.value) return 'CEP não encontrado. Confira os números';
      if (freightError.value) return freightError.value;
      const isWaiting = isLoadingCep.value || isFreightLoading.value;
      return isWaiting || freightList.value.length
        ? ''
        : 'Calcule o frete deste CEP para continuar';
    };

    const validateFreightChoice = (id) => {
      if (id) return '';
      if (!hasShipping.value) return 'Ative a retirada no local para continuar';
      if (isLoadingCep.value || isFreightLoading.value)
        return 'Aguarde o cálculo do frete';
      return freightList.value.length ? 'Escolha uma opção de entrega' : '';
    };

    const {
      formRef: freightFormRef,
      rules: freightRules,
      validate: validateFreightStep,
      validateField: validateFreightField,
      revalidate: revalidateFreight,
    } = useFormValidation({
      'address.cep': validateCepField,
      freightId: validateFreightChoice,
      'address.street': whenCepIsValid(filled('Informe o endereço')),
      'address.number': whenCepIsValid(filled('Informe o número')),
      'address.city': whenCepIsValid(filled('Informe a cidade')),
    });

    let lastLookup = 0;

    const lookupAddress = async () => {
      lastLookup += 1;
      const lookup = lastLookup;
      const { address } = formValue.value;

      isCepNotFound.value = false;
      isLoadingCep.value = true;
      try {
        const response = await fetch(
          `https://viacep.com.br/ws/${address.cep}/json/`
        );
        const data = await response.json();
        if (lookup !== lastLookup) return;
        if (data.erro) {
          isCepNotFound.value = true;
          return;
        }
        // Trocar o CEP limpa os campos; aqui só se completa o que está vazio.
        address.street ||= data.logradouro;
        address.neighborhood ||= data.bairro;
        address.city ||= data.localidade;
        address.state ||= data.uf;
      } catch (err) {
        if (lookup !== lastLookup) return;
        console.error('Error fetching address: ', err);
        toast.error('Não foi possível buscar o endereço. Preencha os campos');
      } finally {
        if (lookup === lastLookup) isLoadingCep.value = false;
      }

      isCepValid.value = true;
      if (!userGoGetIt.value) calculateFreight(address.cep);
    };

    const handleCalculate = () => {
      if (cep(formValue.value.address.cep)) validateFreightField('address.cep');
      else lookupAddress();
    };

    const readSavedAddress = () => {
      try {
        return JSON.parse(localStorage.getItem('address')) || {};
      } catch (err) {
        console.error('Error getting address from local storage: ', err);
        return {};
      }
    };

    // No carrinho lateral não há etapa de frete.
    if (!props.canEdit) {
      if (localStorage.getItem('userGoGetIt') === 'true')
        toggleUserGoGetIt(true);

      const { address } = formValue.value;
      const saved = readSavedAddress();
      Object.assign(address, saved);
      if (props.initialCep) address.cep = props.initialCep;
      // Escolher um frete guarda só o CEP; "Salvar endereço" guarda tudo.
      isAddressSaved.value = !!saved.street;
      if (!userGoGetIt.value && !cep(address.cep)) lookupAddress();

      watch(
        () => address.cep.replace(/\D/g, ''),
        () => {
          lastLookup += 1;
          isLoadingCep.value = false;
          isCepValid.value = false;
          isCepNotFound.value = false;
          Object.assign(address, {
            street: '',
            number: '',
            complement: '',
            neighborhood: '',
            city: '',
            state: '',
          });
          resetFreight();
          if (!cep(address.cep)) lookupAddress();
        }
      );

      watch(userGoGetIt, (isPickup) => {
        if (!isPickup && !cep(address.cep)) lookupAddress();
      });

      watch(
        [isAddressSaved, address],
        ([isSaved], [wasSaved]) => {
          if (isSaved) localStorage.setItem('address', JSON.stringify(address));
          else if (wasSaved) localStorage.removeItem('address');
        },
        { deep: true }
      );

      watch(selectedFreight, (freight) => {
        if (freight && !userGoGetIt.value && !isAddressSaved.value)
          localStorage.setItem('address', JSON.stringify({ cep: address.cep }));
      });

      watch(
        [
          isLoadingCep,
          isFreightLoading,
          isCepValid,
          freightList,
          selectedFreight,
        ],
        () => revalidateFreight(),
        { flush: 'post' }
      );

      watch(
        () => isCepNotFound.value || freightError.value,
        (hasError) => hasError && validateFreightField('address.cep'),
        { flush: 'post' }
      );
    }

    const onComplete = () => {
      confirmOrder();
    };

    return {
      onComplete,
      infoFormRef,
      infoRules,
      validateInfoStep,
      validateFreightStep,
      handleMask,
      wizardRef,
      freightFormRef,
      freightRules,
      freightModel,
      handleCalculate,
      hasShipping,
      userGoGetIt,
      validateCoupon,
      validateCouponStep,
      removeCoupon,
      pickCoupon,
      availableCoupons,
      currentCoupon,
      canGenerate,
      generate,
      couponInput,
      couponFeedback,
      isCouponApplied,
      isCouponLoading,
      dictionary: currentDictionary,
      isDisabled,
      coupon,
      totalDiscount,
      totalPrice,
      openCheckout,
      cart,
      confirmOrder,
      addCurrencyMask,
      formValue,
      themes,
      theme,
      totalProducts,
      handleMinClick,
      isCepValid,
      isLoadingCep,
      isAddressSaved,
    };
  },
  components: {
    FormWizard,
    TabContent,
    DiscountRound,
    NInput,
    NButton,
    Icon,
    AlertCircleOutline,
    BagCheckOutline,
    NForm,
    NFormItem,
    GeneralSmallProduct,
    NSwitch,
    GeneralFreight,
  },
});
</script>
