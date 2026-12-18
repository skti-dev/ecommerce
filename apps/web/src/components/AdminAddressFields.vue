<template>
  <fieldset class="admin-fieldset">
    <legend>Endereço</legend>
    <div class="address">
      <n-form-item
        ref="cepItem"
        class="cep"
        label="CEP"
        :path="`${path}.zipCode`"
        :label-props="{ for: `${path}-cep` }"
      >
        <n-input
          ref="cepInput"
          v-model:value="address.zipCode"
          placeholder="00000-000"
          v-mask="'#####-###'"
          :disabled="disabled"
          :loading="isLoading"
          :input-props="{ id: `${path}-cep`, inputmode: 'numeric' }"
          @update:value="search"
        />
      </n-form-item>
      <n-form-item class="street" label="Rua">
        <n-input v-model:value="address.street" placeholder="Rua" disabled />
      </n-form-item>
      <n-form-item label="Número" :label-props="{ for: `${path}-number` }">
        <n-input
          ref="numberInput"
          v-model:value="address.number"
          placeholder="Número"
          :disabled="!canEdit"
          :input-props="{ id: `${path}-number` }"
        />
      </n-form-item>
      <n-form-item
        class="complement"
        label="Complemento"
        :label-props="{ for: `${path}-complement` }"
      >
        <n-input
          v-model:value="address.complement"
          placeholder="Complemento"
          :disabled="!canEdit"
          :input-props="{ id: `${path}-complement` }"
        />
      </n-form-item>
      <n-form-item label="Bairro">
        <n-input
          v-model:value="address.neighborhood"
          placeholder="Bairro"
          disabled
        />
      </n-form-item>
      <n-form-item label="Cidade">
        <n-input v-model:value="address.city" placeholder="Cidade" disabled />
      </n-form-item>
      <n-form-item label="Estado">
        <n-input v-model:value="address.state" placeholder="UF" disabled />
      </n-form-item>
    </div>
  </fieldset>
</template>

<script>
import { computed, defineComponent, nextTick, ref } from 'vue';
import { NFormItem, NInput } from 'naive-ui';
import { validateCep } from '@/constants/utils';

// Endereço preenchido pelo CEP. `cepError` volta para o formulário, que usa a
// mensagem na validação do campo.
export default defineComponent({
  props: {
    address: { type: Object, required: true },
    path: { type: String, required: true },
    cepError: String,
    disabled: Boolean,
  },
  emits: ['update:cepError'],
  setup(props, { emit, expose }) {
    const isLoading = ref(false);
    const cepItem = ref(null);
    const cepInput = ref(null);
    const numberInput = ref(null);
    let lastCep = '';

    const canEdit = computed(
      () =>
        !props.disabled &&
        !isLoading.value &&
        !props.cepError &&
        validateCep(props.address.zipCode || '')
    );

    const clear = () => {
      for (const key in props.address)
        if (key !== 'zipCode') props.address[key] = '';
    };

    const fail = async (message) => {
      clear();
      emit('update:cepError', message);
      await nextTick();
      cepItem.value?.validate({ trigger: 'blur' }).catch(() => {});
    };

    // Só quando o usuário digita: abrir a tela não refaz a busca.
    const search = async (cep) => {
      if (cep === lastCep) return;
      lastCep = cep;
      emit('update:cepError', '');
      isLoading.value = false;
      if (!validateCep(cep)) return clear();

      isLoading.value = true;
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        if (cep !== lastCep) return;
        if (data.erro) return fail('CEP não encontrado. Confira os números');
        Object.assign(props.address, {
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
        });
        isLoading.value = false;
        await nextTick();
        numberInput.value?.focus();
      } catch (err) {
        console.error('Error validating CEP: ', err);
        if (cep === lastCep)
          fail('Não foi possível consultar o CEP agora. Digite-o de novo');
      } finally {
        if (cep === lastCep) isLoading.value = false;
      }
    };

    expose({ focus: () => cepInput.value?.focus() });

    return { isLoading, cepItem, cepInput, numberInput, canEdit, search };
  },
  components: { NFormItem, NInput },
});
</script>

<style scoped>
.address {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 16px;
}

.street,
.complement {
  grid-column: span 2;
}

@media (max-width: 600px) {
  .address {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cep {
    grid-column: 1 / -1;
  }

  .street,
  .complement {
    grid-column: 1 / -1;
  }
}
</style>
