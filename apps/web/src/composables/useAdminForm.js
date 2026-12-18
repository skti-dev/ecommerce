import { nextTick } from 'vue';
import { useFormValidation } from './useFormValidation';

/**
 * useFormValidation com o que só o painel precisa: foco em campos que não são
 * texto (select, upload) e recusa da API mostrada no próprio campo.
 *
 * `fields`: { 'mensagem ou campo da API': 'caminho do campo no formulário' },
 * para o que não tem o mesmo nome nos dois lados.
 */
export const useAdminForm = (validators, fields = {}) => {
  // caminho -> { value, message }: vale enquanto o valor recusado não mudar
  const refused = new Map();

  const { formRef, rules, validate } = useFormValidation(
    Object.fromEntries(
      Object.entries(validators).map(([path, validator]) => [
        path,
        (value) => {
          const refusal = refused.get(path);
          if (refusal && refusal.value === value) return refusal.message;
          refused.delete(path);
          return validator(value);
        },
      ])
    )
  );

  const check = async () => {
    const isValid = await validate();
    if (isValid) return true;
    await nextTick();
    const field = formRef.value?.$el
      .querySelector('.n-form-item-blank--error')
      ?.closest('.n-form-item');
    if (field && !field.contains(document.activeElement))
      field
        .querySelector('[tabindex="0"], button')
        ?.focus({ preventScroll: true });
    return false;
  };

  return {
    formRef,
    rules,
    validate: () => {
      refused.clear();
      return check();
    },
    // Devolve false quando a mensagem não diz respeito a um campo da tela.
    showRefusal: (message = '', model) => {
      const apiField = message.match(/^Dados inválidos: ([\w.]+)/)?.[1];
      const path = fields[apiField ?? message] ?? apiField;
      if (!(path in validators)) return false;
      const value = path.split('.').reduce((data, key) => data?.[key], model);
      refused.set(path, { value, message });
      check();
      return true;
    },
  };
};
