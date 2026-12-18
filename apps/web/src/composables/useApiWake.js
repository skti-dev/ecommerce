import { ref } from 'vue';
import { API_URL } from '@/constants/variables';

const REQUEST_TIMEOUT = 10_000;
const RETRY_DELAY = 2_000;

const isAwake = async () => {
  try {
    const response = await fetch(`${API_URL}/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });
    // A hospedagem pode responder com uma página HTML própria enquanto liga.
    return response.ok && (await response.json()).ok === true;
  } catch {
    return false;
  }
};

export const apiReady = ref(false);

// Na hospedagem gratuita a API dorme sem visitas: pergunta até ela responder.
export const waitForApi = async () => {
  while (!(await isAwake()))
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
  apiReady.value = true;
};
