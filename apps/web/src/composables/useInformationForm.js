import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import { useInformationStore } from '@/stores/information';
import { useAdminForm } from './useAdminForm';

const copy = (data) => JSON.parse(JSON.stringify(data));

// Formulários de configuração (marca, entrega e site): os três editam o mesmo
// registro, cada um a sua parte, e nenhum campo é obrigatório.
export const useInformationForm = (validators) => {
  const informationStore = useInformationStore();
  const { emptyInformation, editInformation, addInformation } =
    informationStore;
  const { information } = storeToRefs(informationStore);

  const formValue = ref(copy(emptyInformation));
  const isSaving = ref(false);
  const { formRef, rules, validate, showRefusal } = useAdminForm(validators);

  watch(
    information,
    (saved) => {
      // Cópia: o que ainda não foi salvo não pode aparecer no resto da loja.
      formValue.value = copy({ ...emptyInformation, ...saved });
    },
    { immediate: true }
  );

  const save = async () => {
    if (isSaving.value || !(await validate())) return;
    isSaving.value = true;
    try {
      const { message, status, stopped } = await (
        information.value.id ? editInformation : addInformation
      )(formValue.value);
      if (stopped) return;
      if (status) toast.success(message, { closeOnClick: true });
      else if (!showRefusal(message, formValue.value))
        toast.error(message, { closeOnClick: true });
    } finally {
      isSaving.value = false;
    }
  };

  return { information, formValue, formRef, rules, save, isSaving };
};
