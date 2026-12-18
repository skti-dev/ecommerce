import 'vfonts/Lato.css'; // general
import 'vfonts/FiraCode.css'; // monospace
import './assets/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter } from 'vue-router';
import { configs } from './router';

import { plugin as VueTippy } from 'vue-tippy';
import 'tippy.js/dist/tippy.css';

import Vue3Toastify from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';

import 'vue3-carousel/dist/carousel.css';

import mask from './directives/mask';
import clickAway from './directives/clickAway';
import { moneyFormatDirective } from './directives/moneyFormat';

import { installPressFeedback } from './composables/usePressFeedback';

import { waitForApi } from './composables/useApiWake';

import App from './App.vue';
import WakeScreen from './components/WakeScreen.vue';

const WAKE_SCREEN_DELAY = 1200;
const READY_PAUSE = 900;

const app = createApp(App);

app.directive('mask', mask);
app.directive('click-away', clickAway);
app.directive('money-format', moneyFormatDirective);

app.use(VueTippy, {
  defaultProps: {
    allowHTML: true,
  },
});

app.use(Vue3Toastify, {
  autoClose: 4500,
});

const pinia = createPinia();
app.use(pinia);

const openStore = () => {
  // O roteador já navega ao ser instalado, então também espera a API.
  app.use(createRouter(configs));
  app.mount('#app');
  installPressFeedback();
};

// Com a API acordada a loja abre direto; a tela de espera só entra se demorar.
let wakeScreen;
const wakeTimer = setTimeout(() => {
  wakeScreen = createApp(WakeScreen).use(pinia);
  wakeScreen.mount('#app');
}, WAKE_SCREEN_DELAY);

waitForApi().then(() => {
  clearTimeout(wakeTimer);
  if (!wakeScreen) return openStore();
  setTimeout(() => {
    wakeScreen.unmount();
    openStore();
  }, READY_PAUSE);
});
