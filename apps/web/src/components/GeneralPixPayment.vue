<template>
  <section class="pix" aria-live="polite">
    <template v-if="order.pixQrCode">
      <h3>Pague com Pix</h3>
      <img :src="order.pixQrCode" alt="QR Code do Pix" width="260" height="260" />
      <p class="pix__code">{{ order.pixCode }}</p>
      <n-flex justify="center">
        <n-button @click="copy">Copiar código</n-button>
        <n-button
          v-if="order.canSimulatePayment"
          type="success"
          :loading="isPaying"
          @click="pay"
        >
          Simular pagamento
        </n-button>
      </n-flex>
      <p v-if="order.canSimulatePayment">
        Loja de teste: não pague este código. Use "Simular pagamento".
      </p>
    </template>
    <h3 v-else>{{ order.payment_status_display }}</h3>
  </section>
</template>

<style scoped>
.pix {
  max-width: 480px;
  margin: 15px auto;
  padding: 0 10px;
  text-align: center;
}

.pix img {
  max-width: 100%;
  height: auto;
}

.pix__code {
  overflow-wrap: anywhere;
  font-size: 0.8rem;
}
</style>

<script>
import { defineComponent, ref } from 'vue';
import { NButton, NFlex } from 'naive-ui';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import { useOrderStore } from '@/stores/order';
import { useSuccessStore } from '@/stores/success';

export default defineComponent({
  components: { NButton, NFlex },
  setup() {
    const successStore = useSuccessStore();
    const { order } = storeToRefs(successStore);
    const { simulatePayment } = useOrderStore();
    const isPaying = ref(false);

    const copy = async () => {
      await navigator.clipboard.writeText(order.value.pixCode);
      toast.success('Código Pix copiado');
    };

    const pay = async () => {
      isPaying.value = true;
      try {
        successStore.setOrder(await simulatePayment(order.value));
        toast.success('Pagamento aprovado');
      } catch (err) {
        toast.error(err.message || 'Erro ao simular o pagamento');
      } finally {
        isPaying.value = false;
      }
    };

    return { order, isPaying, copy, pay };
  },
});
</script>
