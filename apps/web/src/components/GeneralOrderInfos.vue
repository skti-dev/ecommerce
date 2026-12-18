<template>
  <div class="ui-card-infos">
    <n-card v-for="group in groups" :key="group.title">
      <h3 v-text="group.title"></h3>
      <dl>
        <div v-for="[label, value] in group.rows" :key="label">
          <dt v-text="label"></dt>
          <dd v-text="value"></dd>
        </div>
      </dl>
      <n-button
        v-if="group.hasMap"
        text
        type="success"
        @click="openDeliveryAddressOnMaps()"
      >
        <template #icon>
          <Icon :size="18">
            <Route />
          </Icon>
        </template>
        Visualizar no mapa
      </n-button>
    </n-card>
  </div>
  <div :class="`ui-order-total ${theme === themes.light ? 'light' : 'dark'}`">
    <p v-if="order.totalDiscount" v-text="order.totalDiscount"></p>
    <p class="ui-text-end" v-text="order.formattedPrice"></p>
  </div>
</template>

<script>
import { computed, defineComponent } from 'vue';
import { Icon } from '@vicons/utils';
import { Route } from '@vicons/fa';
import { storeToRefs } from 'pinia';
import { useThemeStore } from '@/stores/theme';
import { useInformationStore } from '@/stores/information';
import { useSuccessStore } from '@/stores/success';
import { NButton, NCard } from 'naive-ui';
import { formatCep, formatCpf, formatPhone } from '@/constants/utils';

export default defineComponent({
  setup() {
    const successStore = useSuccessStore();
    const { order } = storeToRefs(successStore);

    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const informationStore = useInformationStore();
    const { openDeliveryAddressOnMaps } = informationStore;
    const { information } = storeToRefs(informationStore);

    const addressRows = (address = {}) => [
      ['CEP', formatCep(address.cep)],
      ['Endereço', [address.street, address.number].filter(Boolean).join(', ')],
      ['Complemento', address.complement],
      ['Bairro', address.neighborhood],
      ['Cidade', [address.city, address.state].filter(Boolean).join(' - ')],
    ];

    const groups = computed(() => {
      const { costumer, freight } = order.value;
      const isPickup = costumer.userGoGetIt;
      const filled = (rows) => rows.filter(([, value]) => value);

      return [
        {
          title: 'Dados pessoais',
          rows: filled([
            ['Nome', costumer.name],
            ['Email', costumer.email],
            ['CPF', formatCpf(costumer.cpf)],
            ['WhatsApp', formatPhone(costumer.phone)],
          ]),
        },
        {
          title: isPickup ? 'Retirada no local' : 'Dados de entrega',
          hasMap: isPickup,
          rows: filled(
            isPickup
              ? addressRows(information.value?.address)
              : [
                  ...addressRows(costumer.address),
                  ['Prazo de entrega', freight?.delivery_range],
                ]
          ),
        },
      ];
    });

    return {
      groups,
      theme,
      themes,
      openDeliveryAddressOnMaps,
      order,
    };
  },
  components: {
    Icon,
    Route,
    NButton,
    NCard,
  },
});
</script>
