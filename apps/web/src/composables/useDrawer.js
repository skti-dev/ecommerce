import { onMounted, onUnmounted, ref } from 'vue';

let openDrawers = 0;

/**
 * Comportamento comum dos painéis laterais: trava a rolagem da página, recebe o
 * foco, mantém o Tab dentro do painel, fecha com Esc e devolve o foco.
 */
export const useDrawer = (close) => {
  const drawerRef = ref(null);
  let previousFocus = null;

  const onKeydown = (event) => {
    if (event.key === 'Escape') return close?.();
    if (event.key !== 'Tab' || !drawerRef.value) return;

    const items = [
      ...drawerRef.value.querySelectorAll(
        'a[href], button:not(:disabled), input:not(:disabled), [tabindex="0"]'
      ),
    ].filter((item) => item.offsetParent);
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const isOutside = !items.includes(active);

    if (event.shiftKey && (active === first || isOutside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || isOutside)) {
      event.preventDefault();
      first.focus();
    }
  };

  onMounted(() => {
    openDrawers += 1;
    previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeydown);
    drawerRef.value?.focus({ preventScroll: true });
  });

  onUnmounted(() => {
    openDrawers -= 1;
    document.removeEventListener('keydown', onKeydown);
    if (openDrawers > 0) return;
    document.body.style.overflow = '';
    if (previousFocus?.isConnected)
      previousFocus.focus({ preventScroll: true });
  });

  return { drawerRef };
};
