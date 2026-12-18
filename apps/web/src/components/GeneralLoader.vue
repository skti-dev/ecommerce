<template>
  <div class="ui-blocker loader">
    <!-- O símbolo da loja: a energia sobe pelo fio e enche a folha. -->
    <svg
      class="loader__art"
      viewBox="0 0 120 124"
      fill="none"
      role="img"
      aria-label="Carregando"
    >
      <path class="loader__idle" :d="WIRE" />
      <path class="loader__idle" :d="LEAF" />
      <g class="loader__plug">
        <path d="M84 104h8M84 112h8" />
        <path class="loader__plug-body" d="M84 100h-8a8 8 0 0 0 0 16h8z" />
      </g>
      <path class="loader__wire" :d="WIRE" pathLength="100" />
      <g class="loader__leaf">
        <path :d="LEAF" />
        <path class="loader__vein" d="M36 84C50 62 66 44 82 30" />
      </g>
    </svg>
    <Transition name="fade">
      <n-flex vertical class="ui-floating-button" v-if="showRetryButton">
        <n-button
          @click="retry()"
          type="error"
          secondary
          aria-label="Tentar novamente"
        >
          <template #icon>
            <Icon>
              <ServerDns />
            </Icon>
          </template>
          Tentar novamente
        </n-button>
        <n-flex vertical :size="[0, 0]" align="center">
          <n-p style="margin: 0">Recomenda-se tentar de novo.</n-p>
          <n-p style="margin: 0"
            >O carregamento está demorando mais que o normal.</n-p
          >
        </n-flex>
      </n-flex>
    </Transition>
  </div>
</template>

<style scoped>
.loader {
  --loader-idle: #c3d9cd;
  background: linear-gradient(120deg, #f6faf8, #dcefe4);
}

:root[data-theme='dark'] .loader {
  --loader-idle: #34463d;
  background: linear-gradient(120deg, #141816, #17251f);
}

.loader__art {
  width: 104px;
  stroke: var(--primary-color);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.loader .ui-floating-button {
  transform: translateY(124px);
}

.loader__idle {
  stroke: var(--loader-idle);
}

.loader__plug-body {
  fill: var(--primary-color);
}

.loader__wire {
  stroke-dasharray: 100;
  animation: loader-wire 2s ease-in-out infinite;
}

.loader__leaf {
  fill: var(--primary-color);
  animation: loader-leaf 2s ease-in-out infinite;
}

.loader__vein {
  fill: none;
  stroke: #fff;
  stroke-width: 4;
}

:root[data-theme='dark'] .loader__vein {
  stroke: #17251f;
}

@keyframes loader-wire {
  0% {
    stroke-dashoffset: 100;
  }
  35%,
  80% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  100% {
    stroke-dashoffset: 0;
    opacity: 0;
  }
}

@keyframes loader-leaf {
  0%,
  30% {
    clip-path: inset(100% 0 0 0);
  }
  65%,
  80% {
    clip-path: inset(0);
    opacity: 1;
  }
  100% {
    clip-path: inset(0);
    opacity: 0;
  }
}

/* Sem movimento, fica o símbolo completo e parado. */
@media (prefers-reduced-motion: reduce) {
  .loader__wire,
  .loader__leaf {
    animation: none;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: all 150ms ease-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<script>
import { defineComponent, ref, watch } from 'vue';
import { Icon } from '@vicons/utils';
import { useLoadingStore } from '@/stores/loading';
import { storeToRefs } from 'pinia';
import { NButton, NFlex, NP } from 'naive-ui';
import { ServerDns } from '@vicons/carbon';

const WIRE = 'M67 108H34C16 108 22 88 36 84';
const LEAF = 'M36 84C18 44 46 14 100 10c4 54-22 88-64 74z';
const RETRY_AFTER = 5000;

export default defineComponent({
  setup() {
    const { isLoading } = storeToRefs(useLoadingStore());
    const showRetryButton = ref(false);

    // O componente fica montado: a contagem recomeça a cada carregamento.
    let timer;
    watch(
      isLoading,
      (loading) => {
        clearTimeout(timer);
        showRetryButton.value = false;
        if (loading)
          timer = setTimeout(() => {
            showRetryButton.value = true;
          }, RETRY_AFTER);
      },
      { immediate: true }
    );

    const retry = () => {
      window.location.reload();
    };

    return {
      WIRE,
      LEAF,
      showRetryButton,
      retry,
    };
  },
  components: {
    Icon,
    NButton,
    ServerDns,
    NFlex,
    NP,
  },
});
</script>
