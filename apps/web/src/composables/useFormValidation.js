import { nextTick, ref } from 'vue';

/**
 * Validação de um n-form com mensagem em cada campo.
 * `validators`: { 'caminho.do.campo': (valor) => 'mensagem de erro' ou '' }
 * `optional`: caminhos sem o asterisco de obrigatório (o validador aceita vazio).
 *
 * O campo é conferido ao sair dele; depois de marcado com erro, é conferido de
 * novo a cada tecla, para o aviso sumir assim que o valor ficar certo.
 */
export const useFormValidation = (validators, { optional = [] } = {}) => {
  const formRef = ref(null);
  const invalid = new Set();

  const check = (path, value) => {
    const message = validators[path](value);
    message ? invalid.add(path) : invalid.delete(path);
    return message ? new Error(message) : true;
  };

  const rules = Object.fromEntries(
    Object.keys(validators).map((path) => [
      path,
      [
        {
          required: !optional.includes(path),
          trigger: 'blur',
          validator: (_rule, value) => check(path, value),
        },
        {
          trigger: 'input',
          validator: (_rule, value) => !invalid.has(path) || check(path, value),
        },
      ],
    ])
  );

  const focusFirstError = async () => {
    await nextTick();
    const field = formRef.value?.$el
      .querySelector('.n-form-item-blank--error')
      ?.closest('.n-form-item');
    if (!field) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    field.querySelector('input, textarea')?.focus({ preventScroll: true });
    field.scrollIntoView({
      block: 'center',
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const validate = async () => {
    try {
      await formRef.value.validate(
        undefined,
        (rule) => rule.trigger === 'blur'
      );
      return true;
    } catch (errors) {
      if (!Array.isArray(errors)) throw errors;
      await focusFirstError();
      return false;
    }
  };

  const run = (filter) =>
    formRef.value?.validate(undefined, filter).then(
      () => true,
      (errors) => {
        if (!Array.isArray(errors)) throw errors;
        return false;
      }
    );

  /** Confere um campo sem mudar o foco (ex.: recusado por uma consulta à API). */
  const validateField = (path) =>
    run({
      paths: [path],
      shouldRuleBeApplied: (rule) => rule.trigger === 'blur',
    });

  /** Confere de novo só o que já está marcado, quando o valor muda por código. */
  const revalidate = () => run((rule) => rule.trigger === 'input');

  return { formRef, rules, validate, validateField, revalidate };
};
