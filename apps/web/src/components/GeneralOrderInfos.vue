<template>
  <div class="ui-card-infos">
    <n-card>
      <h3>Dados pessoais</h3>
      <ul>
        <li>Nome: {{ order.costumer.name }}</li>
        <li>Email: {{ order.costumer.email }}</li>
        <li>CPF: {{ order.costumer.cpf }}</li>
        <li>Número de Whatsapp: {{ order.costumer.phone }}</li>
      </ul>
      <h3>Dados de entrega</h3>
      <ul v-if="order.costumer.userGoGetIt">
        <li>Retirada no local</li>
        <li
          v-text="`${information.address.street} ${information.address.number}`"
        ></li>
        <li v-text="information.address.neighborhood"></li>
        <li v-text="`${information.address.complement}`"></li>
        <li
          v-text="`${information.address.city} ${information.address.state}`"
        ></li>
        <li>
          <n-button text @click="openDeliveryAddressOnMaps()">
            <template #icon>
              <Icon v-tippy="addressDeliveryStr" :size="20">
                <Route />
              </Icon>
            </template>
            Visualizar no mapa
          </n-button>
        </li>
      </ul>
      <ul v-else>
        <li>CEP: {{ order.costumer.address.cep }}</li>
        <li>
          Endereço: {{ order.costumer.address.street }},
          {{ order.costumer.address.number }}
        </li>
        <li>Complemento: {{ order.costumer.address.complement }}</li>
        <li>Bairro: {{ order.costumer.address.neighborhood }}</li>
        <li>Cidade: {{ order.costumer.address.city }}</li>
        <li>Estado: {{ order.costumer.address.state }}</li>
        <li>Prazo de entrega: {{ order.freight.delivery_range }}</li>
      </ul>
    </n-card>
  </div>
  <div :class="`ui-products ${theme === themes.light ? 'light' : 'dark'}`">
    <p class="ui-text-end no-bold" v-text="`${order.totalDiscount}`"></p>
    <p class="ui-text-end" v-text="`${order.formattedPrice}`"></p>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { Icon } from '@vicons/utils';
import { Route } from '@vicons/fa';
import { storeToRefs } from 'pinia';
import { useThemeStore } from '@/stores/theme';
import { useInformationStore } from '@/stores/information';
import { useSuccessStore } from '@/stores/success';
import { NButton, NCard } from 'naive-ui';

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

    return {
      theme,
      themes,
      information,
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
