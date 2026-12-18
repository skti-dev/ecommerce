<template>
  <AdminModal
    :title="`${dictionary.editOrder} #${order.orderNumber}`"
    :width="560"
    :busy="isRequestOngoing"
    @close="$emit('update:show', false)"
    @confirm="save"
  >
    <section
      v-for="section in sections"
      :key="section.title"
      class="order-info"
    >
      <h3>{{ section.title }}</h3>
      <dl>
        <div v-for="[label, value] in section.items" :key="label">
          <dt>{{ label }}</dt>
          <dd>{{ value || '--' }}</dd>
        </div>
      </dl>
    </section>

    <n-form
      ref="formRef"
      :model="formValue"
      :rules="rules"
      :disabled="isRequestOngoing"
    >
      <n-form-item
        v-for="{ path, options } in statusFields"
        :key="path"
        :label="dictionary[path]"
        :path="path"
      >
        <n-select
          v-model:value="formValue[path]"
          :placeholder="dictionary[path]"
          :options="options"
        />
      </n-form-item>
    </n-form>
  </AdminModal>
</template>

<script>
import { computed, defineComponent, ref } from 'vue';
import { NForm, NFormItem, NSelect } from 'naive-ui';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useInformationStore } from '@/stores/information';
import { useAdminForm } from '@/composables/useAdminForm';
import { requiredOption } from '@/constants/adminValidators';
import {
  paymentStatus,
  deliveryStatus,
  orderStatus,
} from '@/constants/variables';
import AdminModal from './AdminModal.vue';
import { formatCep, formatCpf, formatPhone } from '@/constants/utils';

export default defineComponent({
  props: {
    order: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const { information } = storeToRefs(useInformationStore());

    const formValue = ref({
      ...props.order,
      paymentStatus: props.order.paymentStatus || 'pending',
      deliveryStatus: props.order.deliveryStatus || 'pending',
      orderStatus: props.order.orderStatus || 'pending',
    });

    const addressItems = (address = {}) => [
      ['CEP', formatCep(address.cep || address.zipCode)],
      ['Endereço', [address.street, address.number].filter(Boolean).join(', ')],
      ['Complemento', address.complement],
      ['Bairro', address.neighborhood],
      ['Cidade', [address.city, address.state].filter(Boolean).join(' - ')],
    ];

    const sections = computed(() => {
      const { costumer, freight, formattedDate, price_display } = props.order;
      return [
        {
          title: 'Compra',
          items: [
            ['Data', formattedDate],
            ['Valor total', price_display],
          ],
        },
        {
          title: 'Cliente',
          items: [
            ['Nome', costumer.name],
            ['E-mail', costumer.email],
            ['CPF', formatCpf(costumer.cpf)],
            ...(costumer.phone ? [['Telefone', formatPhone(costumer.phone)]] : []),
          ],
        },
        costumer.userGoGetIt
          ? {
              title: 'Retirada no local',
              items: addressItems(information.value.address),
            }
          : {
              title: 'Entrega',
              items: [
                ...addressItems(costumer.address),
                ['Prazo', freight?.delivery_range],
              ],
            },
      ];
    });

    const { formRef, rules, validate, showRefusal } = useAdminForm(
      {
        paymentStatus: requiredOption('Selecione o status do pagamento'),
        deliveryStatus: requiredOption('Selecione o status da entrega'),
        orderStatus: requiredOption('Selecione o status do pedido'),
      },
      { 'Pedido cancelado não pode ser reaberto': 'orderStatus' }
    );

    const save = async () => {
      if (await validate())
        emit('save', formValue.value, (message) =>
          showRefusal(message, formValue.value)
        );
    };

    return {
      dictionary: dictionary.value.components.AdminOrders,
      formValue,
      sections,
      statusFields: [
        { path: 'paymentStatus', options: paymentStatus },
        { path: 'deliveryStatus', options: deliveryStatus },
        { path: 'orderStatus', options: orderStatus },
      ],
      formRef,
      rules,
      save,
    };
  },
  components: { AdminModal, NForm, NFormItem, NSelect },
});
</script>

<style scoped>
.order-info {
  margin-bottom: 20px;
}

.order-info h3 {
  margin: 0 0 8px;
  font-size: 16px;
}

.order-info dl {
  margin: 0;
}

.order-info dl > div {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 12px;
  padding: 4px 0;
}

.order-info dt {
  opacity: 0.7;
}

.order-info dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
