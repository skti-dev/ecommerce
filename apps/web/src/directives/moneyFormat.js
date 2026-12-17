export const moneyFormatDirective = {
  beforeMount(el, binding) {
    el.oninput = function (e) {
      if (!e.isTrusted) return;

      let value = e.target.value.replace(/\D/g, '').slice(0, 10);
      value = value.replace(/^0+/, '');
      if (value.length <= 2) {
        value = value.padStart(3, '0');
      }
      let intValue = parseInt(value);
      let formatted = (intValue / 100)
        .toFixed(2)
        .replace(/\d(?=(\d{3})+\.)/g, '$&,');
      formatted = formatted.replace('.', ','); // Formato BR

      e.target.value = `${formatted}`;
      e.target.dispatchEvent(new Event('input', { bubbles: true }));
    };
  },
  unmounted(el) {
    el.oninput = null;
  },
};
