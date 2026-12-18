<template>
  <aside v-if="demo.enabled" class="demo-bar" aria-label="Aviso de demonstração">
    <Icon class="demo-bar__icon" :size="16" aria-hidden="true">
      <Flask />
    </Icon>
    <strong class="demo-bar__title">
      {{ isAdmin ? 'Painel de demonstração' : 'Loja de demonstração' }}
    </strong>
    <span class="demo-bar__text demo-bar__wide demo-bar__mid">
      {{
        isAdmin
          ? 'Pode mexer à vontade.'
          : 'Dados fictícios, nenhuma cobrança é real.'
      }}
    </span>
    <span class="demo-bar__text">
      <Icon class="demo-bar__icon demo-bar__wide" :size="14" aria-hidden="true">
        <Refresh />
      </Icon>
      <span class="demo-bar__wide">Tudo volta ao original todo dia às</span>
      <span class="demo-bar__narrow">Volta ao original às</span>
      {{ demo.resetTime }}<span v-if="zoneLabel" class="demo-bar__mid">
        ({{ zoneLabel }})</span
      >
    </span>
    <router-link v-if="!isAdmin && !isLogin" to="/login" class="demo-bar__link">
      Conhecer o painel
    </router-link>
  </aside>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { Icon } from '@vicons/utils';
import { Flask, Refresh } from '@vicons/tabler';
import { useDemoStore } from '@/stores/demo';

const route = useRoute();
const demoStore = useDemoStore();
const { demo, zoneLabel } = storeToRefs(demoStore);

const isAdmin = computed(() => route.path.startsWith('/admin'));
const isLogin = computed(() => route.path === '/login');

onMounted(demoStore.loadDemo);
</script>

<style scoped>
.demo-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 8px;
  min-height: 32px;
  padding: 6px 16px;
  font-size: 13px;
  line-height: 1.35;
  text-align: center;
  color: #0e5c34;
  background-color: #e8f5ee;
  border-bottom: 1px solid rgba(24, 160, 88, 0.25);
}

:root[data-theme='dark'] .demo-bar {
  color: #9debc9;
  background-color: #17251f;
  border-bottom-color: rgba(99, 226, 183, 0.2);
}

.demo-bar__icon {
  flex: none;
  vertical-align: -2px;
}

.demo-bar__title {
  font-weight: 600;
}

.demo-bar__text {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.demo-bar__text.demo-bar__wide {
  white-space: normal;
}

.demo-bar__link {
  color: inherit;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}

.demo-bar__link:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
  border-radius: 2px;
}

.demo-bar__narrow {
  display: none;
}

@media (max-width: 1023px) {
  .demo-bar__mid {
    display: none;
  }
}

@media (max-width: 767px) {
  .demo-bar {
    padding: 6px 12px;
    font-size: 12px;
  }

  .demo-bar__wide {
    display: none;
  }

  .demo-bar__narrow {
    display: inline;
  }
}
</style>
