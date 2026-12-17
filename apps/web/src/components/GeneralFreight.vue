<template>
  <n-flex
    :gap="10"
    align="center"
    :wrap="true"
    style="width: 100%; margin-bottom: 10px"
  >
    <n-flex
      v-if="information.delivery?.hasWithdrawal"
      :gap="10"
      align="center"
      :wrap="false"
      style="flex: 1; min-width: 300px"
    >
      <n-button text @click="toggleUserGoGetIt()">
        <template #icon>
          <Icon v-tippy="addressDeliveryStr" :size="20">
            <Route @click="openDeliveryAddressOnMaps()" />
          </Icon>
        </template>
        Vou retirar no local
      </n-button>
      <n-switch @click="toggleUserGoGetIt()" :value="userGoGetIt" />
      <n-button
        v-if="information.delivery?.hasWithdrawal && userGoGetIt"
        @click="openDeliveryAddressOnMaps()"
        style="cursor: pointer; position: absolute; transform: translateY(25px)"
        text
      >
        <template #icon>
          <Icon v-tippy="addressDeliveryStr" :size="20">
            <IosPin @click="openDeliveryAddressOnMaps()" />
          </Icon>
        </template>
        Visualizar no Google Maps
      </n-button>
    </n-flex>
    <p
      style="margin-top: 15px"
      v-if="information.delivery?.hasWithdrawal && userGoGetIt"
    >
      <n-button text @click="copyToClipboard" title="Copiar endereço">
        <template #icon>
          <Icon>
            <DocumentCopy20Regular />
          </Icon>
        </template>
      </n-button>
      {{ addressDeliveryStr }}
    </p>
    <n-flex
      v-if="!userGoGetIt && information.delivery?.hasShipping"
      :gap="10"
      align="center"
      :wrap="false"
      style="flex: 1; min-width: 300px"
    >
      <n-input
        v-model:value="currentCep"
        :placeholder="'CEP'"
        v-mask="'#####-###'"
        @keypress.enter="handleCep"
      />
      <n-button
        @click="handleCep"
        :loading="isFreightLoading"
        :disabled="isFreightLoading"
      >
        <template #icon>
          <Icon>
            <Truck />
          </Icon>
        </template>
        Calcular frete
      </n-button>
    </n-flex>

  </n-flex>
  <n-flex
    v-if="freightList?.length"
    :gap="10"
    style="
      width: 100%;
      margin: 10px 0;
      max-height: 30vh;
      overflow-y: auto;
      overflow-x: hidden;
      cursor: pointer;
    "
    vertical
  >
    <n-flex
      v-for="freight in freightList"
      :key="freight.id"
      :gap="10"
      align="center"
      justify="space-between"
      :wrap="false"
      :style="`min-width: 300px; min-height: 75px;border: 1px solid ${selectedFreight?.id === freight.id ? 'var(--primary-color)' : 'var(--primary-color-transparent)'}; border-radius: 3px;padding: 20px`"
      v-show="!freight.error"
      @click="() => handleFreightChange(freight.id)"
    >
      <n-flex align="center" justify-content="center" :gap="20">
        <n-radio
          name="freight-selection"
          :checked="selectedFreight?.id === freight.id"
          :value="freight.id"
          @change="handleFreightChange"
        />
      </n-flex>
      <n-flex :gap="10" vertical>
        <p v-text="freight.company.name" :title="freight.company.name" />
        <p v-text="freight.name" :title="freight.name" />
        <p v-text="freight.delivery_range" />
        <p v-text="freight.formattedPrice" :title="freight.formattedPrice" />
      </n-flex>
    </n-flex>
  </n-flex>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue';
import { NButton, NInput, NFlex, NRadio, NSwitch } from 'naive-ui';
import { Truck, Route } from '@vicons/tabler';
import { DocumentCopy20Regular } from '@vicons/fluent';
import { Icon } from '@vicons/utils';
import { IosPin } from '@vicons/ionicons4';
import { useFreightStore } from '@/stores/freight';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import { useInformationStore } from '@/stores/information';

export default defineComponent({
  emits: ['update:selectedFreight', 'update:userGoGetIt', 'update:cep'],
  props: {
    initialCep: {
      type: String,
      default: '',
    },
  },
  components: {
    NRadio,
    NButton,
    NInput,
    NFlex,
    Icon,
    Truck,
    Route,
    NSwitch,
    DocumentCopy20Regular,
    IosPin,
  },
  setup(props, { emit }) {
    const freightStore = useFreightStore();
    const { calculateFreight, setSelectedFreight, toggleUserGoGetIt } =
      freightStore;
    const { isFreightLoading, freightList, selectedFreight, userGoGetIt } =
      storeToRefs(freightStore);
    const currentCep = ref(props.initialCep);

    const informationStore = useInformationStore();
    const { openDeliveryAddressOnMaps } = informationStore;
    const { addressDeliveryStr, information } = storeToRefs(informationStore);

    onMounted(() => {
      if (props.initialCep) {
        calculateFreight(props.initialCep);
        return;
      }
      const lastUserGoGetIt = localStorage.getItem('userGoGetIt') === 'true';
      if (lastUserGoGetIt) {
        toggleUserGoGetIt(true);
        return;
      }
      const lastCep = localStorage.getItem('address');
      if (lastCep) {
        try {
          const address = JSON.parse(lastCep);
          currentCep.value = address.cep;
          emit('update:cep', address.cep);
          if (!selectedFreight.value) calculateFreight(address.cep);
        } catch (error) {
          console.error(error);
        }
      }
    });

    const handleCep = () => {
      if (!currentCep.value?.trim()) return;
      const cepNumbers = currentCep.value.replace(/\D/g, '');
      if (cepNumbers.length !== 8 || /^(\d)\1{7}$/.test(cepNumbers))
        return toast.error('CEP inválido');

      emit('update:cep', currentCep.value);
      calculateFreight(currentCep.value);
    };

    const handleFreightChange = (event) => {
      const key = event.target?.value || event;
      const item = freightList.value.find((freight) => freight.id === key);
      if (!item) return;

      localStorage.setItem(
        'address',
        JSON.stringify({ cep: currentCep.value })
      );
      setSelectedFreight(item);
      emit('update:selectedFreight', item);
    };

    const copyToClipboard = () => {
      navigator.clipboard.writeText(addressDeliveryStr.value);
      toast.success('Endereço copiado');
    };

    return {
      copyToClipboard,
      currentCep,
      handleCep,
      isFreightLoading,
      freightList,
      selectedFreight,
      handleFreightChange,
      information,
      userGoGetIt,
      openDeliveryAddressOnMaps,
      addressDeliveryStr,
      toggleUserGoGetIt,
    };
  },
});
</script>
