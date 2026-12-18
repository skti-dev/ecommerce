<template>
  <section class="pix ui-shadow" aria-live="polite">
    <template v-if="order.pixQrCode">
      <h3>Pague com Pix</h3>
      <img
        :src="order.pixQrCode"
        alt="QR Code do Pix"
        width="240"
        height="240"
      />
      <p class="pix__code">{{ order.pixCode }}</p>
      <div class="pix__actions">
        <n-button size="large" secondary @click="copy">
          <template #icon>
            <Icon><ContentCopyRound /></Icon>
          </template>
          Copiar código
        </n-button>
        <n-button
          v-if="order.canSimulatePayment"
          size="large"
          type="success"
          :loading="isPaying"
          @click="pay"
        >
          Simular pagamento
        </n-button>
      </div>
      <p v-if="order.canSimulatePayment" class="pix__hint" role="note">
        Loja de teste: não pague este código. Use "Simular pagamento".
      </p>
    </template>
    <div v-else class="pix__status">
      <Icon :size="32" class="ui-icon-center">
        <CheckCircleRound v-if="isPaid" />
        <AccessTimeRound v-else />
      </Icon>
      <div>
        <p>Status do pagamento</p>
        <h3>{{ order.payment_status_display }}</h3>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pix {
  margin: 0 0 25px;
  padding: 20px;
  border: 1px solid rgba(128, 128, 128, 0.2);
  border-radius: 3px;
  text-align: center;
}

.pix h3 {
  margin: 0;
}

.pix img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 15px auto;
  border-radius: 3px;
  background-color: #fff;
}

.pix__code {
  max-width: 480px;
  margin: 0 auto 15px;
  padding: 10px;
  border: 1px dashed rgba(128, 128, 128, 0.5);
  border-radius: 3px;
  overflow-wrap: anywhere;
  font-size: 13px;
}

.pix__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.pix__actions > * {
  flex: 1 1 180px;
  max-width: 235px;
}

.pix__hint {
  margin: 15px auto 0;
  max-width: 420px;
  padding: 10px 14px;
  border: 1px solid rgba(208, 48, 80, 0.45);
  border-radius: 3px;
  background: rgba(208, 48, 80, 0.1);
  color: #d03050;
  font-size: 14px;
  font-weight: 600;
}

html[data-theme='dark'] .pix__hint {
  border-color: rgba(255, 122, 147, 0.45);
  background: rgba(255, 122, 147, 0.12);
  color: #ff7a93;
}

.pix__status {
  display: flex;
  align-items: center;
  gap: 15px;
  text-align: left;
}

@media (max-width: 440px) {
  .pix__actions > * {
    max-width: none;
  }
}
</style>

<script>
import { computed, defineComponent, ref } from 'vue';
import { NButton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import {
  AccessTimeRound,
  CheckCircleRound,
  ContentCopyRound,
} from '@vicons/material';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import { useOrderStore } from '@/stores/order';
import { useSuccessStore } from '@/stores/success';

export default defineComponent({
  components: {
    NButton,
    Icon,
    AccessTimeRound,
    CheckCircleRound,
    ContentCopyRound,
  },
  setup() {
    const successStore = useSuccessStore();
    const { order } = storeToRefs(successStore);
    const { simulatePayment } = useOrderStore();
    const isPaying = ref(false);
    const isPaid = computed(() => order.value.paymentStatus === 'approved');

    const copy = async () => {
      try {
        await navigator.clipboard.writeText(order.value.pixCode);
        toast.success('Código Pix copiado');
      } catch {
        toast.error('Não foi possível copiar. Selecione o código e copie.');
      }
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

    return { order, isPaying, isPaid, copy, pay };
  },
});
</script>
