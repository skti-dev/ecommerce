// Marca com `data-pressed` o botão tocado. Um toque rápido dura menos que a
// animação, então a marca fica por um tempo mínimo para o aperto ser visto.
const TARGETS =
  '.n-button, .wizard-btn, .ui-icon-button, .carousel__prev, .carousel__next';
const DISABLED =
  ':disabled, .n-button--disabled, .n-button--loading, [aria-disabled="true"]';
const MIN_TIME = 130;

export const installPressFeedback = () => {
  document.addEventListener(
    'pointerdown',
    (event) => {
      const button = event.target.closest?.(TARGETS);
      if (event.button || !button || button.matches(DISABLED)) return;

      const start = performance.now();
      button.dataset.pressed = '';

      const release = () => {
        const left = Math.max(0, MIN_TIME - (performance.now() - start));
        setTimeout(() => delete button.dataset.pressed, left);
        ['pointerup', 'pointercancel', 'blur'].forEach((name) =>
          window.removeEventListener(name, release)
        );
      };
      ['pointerup', 'pointercancel', 'blur'].forEach((name) =>
        window.addEventListener(name, release)
      );
    },
    { passive: true }
  );
};
