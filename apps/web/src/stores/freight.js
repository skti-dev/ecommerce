import { ref, computed, watch } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { API_URL } from '@/constants/variables';
import { useCartStore } from './cart';
import { toast } from 'vue3-toastify';

export const useFreightStore = defineStore('freightState', () => {
  const isFreightListOpen = ref(false);
  const freightList = ref([]);
  const hasFreightError = ref(false);
  const freightError = ref('');
  const isFreightLoading = ref(false);
  const errorCount = ref(0);
  const selectedFreight = ref(null);
  const userGoGetIt = ref(false);
  const userGoGetItFreight = {
    id: 'userGoGetIt',
    name: 'Retirada no local',
    price: '0.00',
    delivery_range: 'Retirada imediata',
  };

  // Só a consulta mais recente vale: CEP, carrinho ou retirada podem mudar no meio.
  let lastRequest = 0;

  const resetFreight = () => {
    lastRequest += 1;
    isFreightLoading.value = false;
    freightError.value = '';
    freightList.value = [];
    if (!userGoGetIt.value) selectedFreight.value = null;
  };

  const toggleIsFreightListOpen = (force) => {
    isFreightListOpen.value = force ?? !isFreightListOpen.value;
  };

  const toggleUserGoGetIt = (force) => {
    localStorage.setItem('userGoGetIt', force ?? !userGoGetIt.value);
    userGoGetIt.value = force ?? !userGoGetIt.value;

    resetFreight();
    if (userGoGetIt.value) selectedFreight.value = userGoGetItFreight;
  };

  const setSelectedFreight = (freight) => {
    selectedFreight.value = freight;
  };

  const cartStore = useCartStore();
  const { cart } = storeToRefs(cartStore);

  // O frete depende do carrinho: mudou um, o outro precisa ser recalculado.
  watch(cart, resetFreight, { deep: true });

  const sortByPrice = (a, b) => {
    const priceA = parseFloat(a.price);
    const priceB = parseFloat(b.price);

    if (priceA < priceB) return -1;
    if (priceA > priceB) return 1;
    return 0;
  };

  // A mensagem aparece no campo do CEP.
  const rejectFreight = (message) => {
    errorCount.value += 1;
    hasFreightError.value = true;
    freightError.value = message;
    freightList.value = [];
    selectedFreight.value = null;
  };

  const calculateFreight = async (cep) => {
    lastRequest += 1;
    const request = lastRequest;

    try {
      isFreightLoading.value = true;
      hasFreightError.value = false;
      freightError.value = '';

      if (localStorage.getItem('userGoGetIt') === 'true') {
        localStorage.setItem('userGoGetIt', false);
      }

      const body = {
        cep,
        cart: cart.value.map(({ id, quantity }) => ({ id, quantity })),
      };

      const url = `${API_URL}/freight`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (request !== lastRequest) return;
      if (!response.ok) {
        rejectFreight(data.message || 'Não foi possível calcular o frete');
        return;
      }
      const formattedData = data
        .filter((freight) => !freight.error)
        .map((freight) => {
          return {
            ...freight,
            formattedPrice: `R$ ${parseFloat(freight.price)
              .toFixed(2)
              .replace('.', ',')}`,
          };
        });
      if (formattedData.length === 0) {
        rejectFreight('Não há entrega para este CEP');
        return;
      }
      freightList.value = [...formattedData.sort(sortByPrice)];
      // Mantém a opção já escolhida, com o preço recalculado.
      selectedFreight.value =
        freightList.value.find(({ id }) => id === selectedFreight.value?.id) ||
        null;
      errorCount.value = 0;
    } catch (err) {
      console.error(err);
      if (request !== lastRequest) return;
      rejectFreight('');
      toast.error('Erro ao calcular o frete. Tente de novo');
    } finally {
      if (request === lastRequest) isFreightLoading.value = false;
    }
  };

  const freightValue = computed(() => {
    if (!selectedFreight.value) return 0;
    return selectedFreight.value.price;
  });

  return {
    freightValue,
    calculateFreight,
    freightList,
    hasFreightError,
    freightError,
    resetFreight,
    isFreightLoading,
    isFreightListOpen,
    toggleIsFreightListOpen,
    errorCount,
    selectedFreight,
    setSelectedFreight,
    toggleUserGoGetIt,
    userGoGetIt,
    userGoGetItFreight,
  };
});
