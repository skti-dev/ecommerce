import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';

const ZONES = { 'America/Sao_Paulo': 'horário de Brasília' };

// Modo demonstração: a API diz se está ligado, o login de visitante e o reset.
export const useDemoStore = defineStore('demoState', () => {
  const demo = ref({ enabled: false });
  let request;

  const loadDemo = () =>
    (request ??= fetch(`${API_URL}/demo`)
      .then((res) => (res.ok ? res.json() : { enabled: false }))
      .then((data) => (demo.value = data))
      .catch(() => {}));

  const zoneLabel = computed(
    () => ZONES[demo.value.timeZone] || demo.value.timeZone || ''
  );

  return { demo, loadDemo, zoneLabel };
});
