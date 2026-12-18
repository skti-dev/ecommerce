<template>
  <section v-if="delivery.hasWithdrawal" class="pickup">
    <div class="pickup__toggle">
      <n-switch
        :value="userGoGetIt"
        aria-labelledby="pickup-label"
        @update:value="toggleUserGoGetIt"
      />
      <span id="pickup-label" @click="toggleUserGoGetIt()"
        >Vou retirar no local</span
      >
    </div>
    <div v-if="userGoGetIt" class="pickup__address">
      <p>{{ pickupAddress }}</p>
      <div class="pickup__actions">
        <n-button size="small" @click="openDeliveryAddressOnMaps()">
          <template #icon>
            <Icon><IosPin /></Icon>
          </template>
          Ver no Google Maps
        </n-button>
        <n-button size="small" @click="copyToClipboard()">
          <template #icon>
            <Icon><DocumentCopy20Regular /></Icon>
          </template>
          Copiar endereço
        </n-button>
      </div>
    </div>
  </section>

  <template v-if="!userGoGetIt">
    <div v-if="delivery.hasShipping !== false" class="cep">
      <n-form-item
        class="cep__field"
        label="CEP de entrega"
        path="address.cep"
        :label-props="{ for: 'address-cep' }"
      >
        <n-input
          :value="cep"
          placeholder="00000-000"
          :input-props="{
            id: 'address-cep',
            inputmode: 'numeric',
            autocomplete: 'postal-code',
          }"
          v-mask="'#####-###'"
          @update:value="$emit('update:cep', $event)"
          @keydown.enter.prevent="$emit('calculate')"
        />
      </n-form-item>
      <n-button
        class="cep__button"
        size="large"
        :loading="loading || isFreightLoading"
        @click="$emit('calculate')"
      >
        <template #icon>
          <Icon><Truck /></Icon>
        </template>
        Calcular frete
      </n-button>
    </div>

    <n-form-item path="freightId" :show-label="false" class="freight">
      <div
        v-if="freightList.length"
        class="freight__list"
        role="radiogroup"
        aria-label="Opções de entrega"
      >
        <label
          v-for="freight in freightList"
          :key="freight.id"
          class="freight__option"
          :class="{ 'is-selected': selectedFreight?.id === freight.id }"
        >
          <input
            type="radio"
            name="freight-selection"
            :value="freight.id"
            :checked="selectedFreight?.id === freight.id"
            @change="setSelectedFreight(freight)"
          />
          <span class="freight__info">
            <strong>{{ freight.name }}</strong>
            <span class="freight__details"
              >{{ freight.company.name }} · {{ freight.delivery_range }}</span
            >
          </span>
          <strong class="freight__price">{{ freight.formattedPrice }}</strong>
        </label>
      </div>
    </n-form-item>
  </template>
</template>

<script>
import { computed, defineComponent } from 'vue';
import { NButton, NFormItem, NInput, NSwitch } from 'naive-ui';
import { Truck } from '@vicons/tabler';
import { DocumentCopy20Regular } from '@vicons/fluent';
import { Icon } from '@vicons/utils';
import { IosPin } from '@vicons/ionicons4';
import { useFreightStore } from '@/stores/freight';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import { useInformationStore } from '@/stores/information';

/** Fica dentro do n-form da etapa Frete, que confere `address.cep` e `freightId`. */
export default defineComponent({
  emits: ['update:cep', 'calculate'],
  props: {
    cep: {
      type: String,
      default: '',
    },
    loading: Boolean,
  },
  components: {
    NButton,
    NFormItem,
    NInput,
    NSwitch,
    Icon,
    Truck,
    DocumentCopy20Regular,
    IosPin,
  },
  setup() {
    const freightStore = useFreightStore();
    const { setSelectedFreight, toggleUserGoGetIt } = freightStore;
    const { isFreightLoading, freightList, selectedFreight, userGoGetIt } =
      storeToRefs(freightStore);

    const informationStore = useInformationStore();
    const { openDeliveryAddressOnMaps } = informationStore;
    const { information } = storeToRefs(informationStore);

    const delivery = computed(() => information.value?.delivery || {});

    const pickupAddress = computed(() => {
      const { street, number, complement, neighborhood, city, state, zipCode } =
        delivery.value.address || {};
      return [
        street,
        number,
        complement,
        neighborhood,
        [city, state].filter(Boolean).join(' - '),
        zipCode && `CEP ${zipCode}`,
      ]
        .filter(Boolean)
        .join(', ');
    });

    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(pickupAddress.value);
        toast.success('Endereço copiado');
      } catch (err) {
        console.error('Error copying address: ', err);
        toast.error('Não foi possível copiar');
      }
    };

    return {
      copyToClipboard,
      delivery,
      freightList,
      isFreightLoading,
      openDeliveryAddressOnMaps,
      pickupAddress,
      selectedFreight,
      setSelectedFreight,
      toggleUserGoGetIt,
      userGoGetIt,
    };
  },
});
</script>

<style scoped>
.pickup {
  margin-bottom: 20px;
}

.pickup__toggle {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pickup__toggle span {
  cursor: pointer;
}

.pickup__address {
  margin-top: 12px;
  padding: 14px 16px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 6px;
}

.pickup__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.cep {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.cep__field {
  flex: 1;
  min-width: 0;
  max-width: 260px;
}

/* Alinha o botão ao campo, descendo a altura do rótulo. */
.cep__button {
  margin-top: 28px;
}

.freight__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.freight__option {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 6px;
  line-height: 1.4;
  cursor: pointer;
  transition:
    border-color 150ms ease-out,
    background-color 150ms ease-out;
}

.freight__option:hover {
  border-color: var(--primary-color);
}

.freight__option.is-selected {
  border-color: var(--primary-color);
  background-color: var(--primary-color-transparent);
}

.freight__option:has(input:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

/* Desenhado aqui porque o rádio do navegador fica branco no tema escuro. */
.freight__option input {
  appearance: none;
  flex: none;
  box-sizing: border-box;
  width: 18px;
  height: 18px;
  margin: 0;
  color: inherit;
  border: 1px solid color-mix(in srgb, currentColor 50%, transparent);
  border-radius: 50%;
  outline: none;
  cursor: pointer;
}

.freight__option input:checked {
  border: 5px solid var(--primary-color);
}

.freight__info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.freight__option strong {
  font-weight: 700;
}

.freight__details {
  font-size: 14px;
  opacity: 0.75;
}

.freight__price {
  flex: none;
  font-size: 16px;
  white-space: nowrap;
}

.freight :deep(.n-form-item-blank) {
  min-height: 0;
}
</style>
