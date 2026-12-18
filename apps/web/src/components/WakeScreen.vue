<template>
  <main class="wake" :class="{ 'is-ready': apiReady }">
    <div class="wake__content">
      <!-- O fio sai da tomada e, quando a energia chega, a folha acende. -->
      <svg
        class="wake__art"
        viewBox="0 0 360 170"
        fill="none"
        aria-hidden="true"
      >
        <g class="wake__plug">
          <path d="M8 124h12M8 140h12" />
          <path d="M20 116h14a16 16 0 0 1 0 32H20z" />
        </g>
        <path class="wake__wire" :d="WIRE" />
        <path
          class="wake__wire wake__wire--live"
          :d="WIRE"
          pathLength="100"
          :style="{ strokeDashoffset: 100 - progress }"
        />
        <path class="wake__spark" :d="WIRE" pathLength="100" />
        <g class="wake__leaf">
          <path d="M276 104C262 58 290 22 346 16c4 56-22 92-70 88z" />
          <path class="wake__vein" d="M276 104C290 76 306 56 326 38" />
        </g>
      </svg>

      <p class="wake__brand">Folha <span>&amp;</span> Fio</p>
      <div role="status">
        <h1 class="wake__title">{{ title }}</h1>
        <p class="wake__text">{{ text }}</p>
      </div>
      <p v-if="!apiReady" class="wake__time">
        Ligando há <strong>{{ elapsedLabel }}</strong>
      </p>
      <a
        v-if="isLate && !apiReady"
        class="wake__link"
        href="https://github.com/skti-dev/ecommerce"
        target="_blank"
        rel="noopener"
      >
        Ver o projeto no GitHub
      </a>
    </div>
  </main>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { apiReady } from '@/composables/useApiWake';
import { useThemeStore } from '@/stores/theme';

const WIRE = 'M50 132C98 132 96 72 140 72s40 76 84 76c32 0 44-18 52-44';
const LATE_AFTER = 120;

// A loja ainda não montou: a store aplica o tema salvo na página.
useThemeStore();

const startedAt = Date.now();
const elapsed = ref(0);
let timer;
onMounted(() => {
  timer = setInterval(() => {
    elapsed.value = Math.floor((Date.now() - startedAt) / 1000);
  }, 1000);
});
onUnmounted(() => clearInterval(timer));

// Estimativa pelo tempo: desacelera e só completa quando a API responde.
const progress = computed(() =>
  apiReady.value ? 100 : 6 + 86 * (1 - Math.exp(-elapsed.value / 28))
);
const isLate = computed(() => elapsed.value >= LATE_AFTER);
const elapsedLabel = computed(() => {
  const minutes = Math.floor(elapsed.value / 60);
  const seconds = elapsed.value % 60;
  return minutes ? `${minutes} min ${seconds} s` : `${seconds} s`;
});

const title = computed(() => {
  if (apiReady.value) return 'Tudo pronto!';
  return isLate.value
    ? 'Está demorando mais que o normal'
    : 'Ligando o servidor da loja';
});
const text = computed(() => {
  if (apiReady.value) return 'Abrindo a loja.';
  return isLate.value
    ? 'O servidor pode estar fora do ar. Continuamos tentando e a loja abre sozinha se ele voltar.'
    : 'Esta é uma loja de demonstração, e o servidor gratuito dorme quando fica sem visitas. Ele costuma acordar em cerca de um minuto, e a loja abre sozinha.';
});
</script>

<style scoped>
.wake {
  --wake-ink: #1f2a24;
  --wake-muted: #55635b;
  --wake-idle: #c3d9cd;
  --wake-green: #18a058;
  --wake-accent: #0e7a41;
  position: fixed;
  inset: 0;
  display: flex;
  overflow-y: auto;
  padding: 32px 24px;
  color: var(--wake-ink);
  background: linear-gradient(120deg, #f6faf8, #dcefe4);
  font-family:
    v-sans,
    system-ui,
    -apple-system,
    'Segoe UI',
    sans-serif;
  text-align: center;
  animation: wake-in 300ms ease-out;
}

:root[data-theme='dark'] .wake {
  --wake-ink: #eef5f1;
  --wake-muted: #a9b9b0;
  --wake-idle: #34463d;
  --wake-green: #63e2b7;
  --wake-accent: #63e2b7;
  background: linear-gradient(120deg, #141816, #17251f);
}

.wake__content {
  width: 100%;
  max-width: 480px;
  margin: auto;
}

.wake__art {
  display: block;
  width: min(100%, 360px);
  margin: 0 auto 28px;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.wake__plug {
  stroke: var(--wake-green);
}

.wake__plug path:last-child {
  fill: var(--wake-green);
}

.wake__wire {
  stroke: var(--wake-idle);
}

.wake__wire--live {
  stroke: var(--wake-green);
  stroke-dasharray: 100;
  transition: stroke-dashoffset 1s linear;
}

.is-ready .wake__wire--live {
  transition: stroke-dashoffset 450ms ease-out;
}

.wake__spark {
  stroke: #fff;
  stroke-width: 2;
  stroke-dasharray: 5 120;
  stroke-dashoffset: 5;
  opacity: 0.9;
  animation: wake-spark 2.4s linear infinite;
}

.is-ready .wake__spark {
  display: none;
}

.wake__leaf {
  stroke: var(--wake-idle);
  fill: transparent;
  transform-origin: 276px 104px;
  transition:
    fill 350ms ease-out 350ms,
    stroke 350ms ease-out 350ms;
  animation: wake-sway 4s ease-in-out infinite;
}

.is-ready .wake__leaf {
  stroke: var(--wake-green);
  fill: var(--wake-green);
}

.wake__vein {
  fill: none;
  stroke-width: 4;
}

.is-ready .wake__vein {
  stroke: #fff;
}

.wake__brand {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
}

.wake__brand span {
  color: var(--wake-accent);
}

.wake__title {
  margin: 0 0 12px;
  font-size: clamp(26px, 6vw, 34px);
  font-weight: 600;
  line-height: 1.2;
  text-wrap: balance;
}

.wake__text {
  margin: 0;
  font-size: 16px;
  line-height: 1.55;
  color: var(--wake-muted);
  text-wrap: pretty;
}

.wake__time {
  margin: 24px 0 0;
  font-size: 14px;
  color: var(--wake-muted);
  font-variant-numeric: tabular-nums;
}

.wake__time strong {
  font-weight: 600;
  color: var(--wake-accent);
}

.wake__link {
  display: inline-block;
  margin-top: 12px;
  padding: 8px;
  color: var(--wake-accent);
  font-weight: 600;
  text-underline-offset: 3px;
}

.wake__link:focus-visible {
  outline: 2px solid var(--wake-accent);
  border-radius: 4px;
}

@keyframes wake-in {
  from {
    opacity: 0;
  }
}

@keyframes wake-spark {
  to {
    stroke-dashoffset: -100;
  }
}

@keyframes wake-sway {
  50% {
    transform: rotate(4deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .wake,
  .wake__leaf {
    animation: none;
  }

  .wake__spark {
    display: none;
  }

  .wake__wire--live {
    transition: none;
  }
}
</style>
