<template>
  <n-flex :gap="10" align="center" :wrap="false" style="max-width: 300px; width: 100%">
    <n-p style="margin: 0; padding: 0"> Ordenação: </n-p>
    <n-select
      :options="options"
      v-model:value="selected"
      @update:value="handleChange"
      clearable
      placeholder="Ordenar por"
    ></n-select>
  </n-flex>
</template>

<script>
import { ref } from 'vue';
import { NSelect, NFlex, NP } from 'naive-ui';

export default {
  emits: ['change'],
  props: {
    value: {
      type: String,
      default: 'price_asc',
    },
  },
  setup(props, { emit }) {
    const selected = ref(props.value);
    const options = [
      { label: 'Menor preço primeiro', value: 'price_asc' },
      { label: 'Melhores avaliações', value: 'rating_desc' },
      { label: 'Maior preço primeiro', value: 'price_desc' },
      { label: 'Maiores descontos', value: 'discount_desc' },
    ];

    const handleChange = (value) => {
      selected.value = value;
      emit('change', value);
    };

    return {
      selected,
      options,
      handleChange,
    };
  },
  components: {
    NSelect,
    NFlex,
    NP,
  },
};
</script>
