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

import App from './App.vue';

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

app.use(createPinia());
app.use(createRouter(configs));

app.mount('#app');

installPressFeedback();
