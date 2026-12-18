import { onUnmounted, ref } from 'vue';

/** Pulso curto no ícone (classe `is-popping`) ao confirmar uma ação. */
export const usePop = () => {
  const isPopping = ref(false);
  let timer;

  const pop = () => {
    clearTimeout(timer);
    isPopping.value = true;
    timer = setTimeout(() => (isPopping.value = false), 450);
  };

  onUnmounted(() => clearTimeout(timer));

  return { isPopping, pop };
};
