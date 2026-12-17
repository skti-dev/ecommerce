<template>
  <n-flex justify="center" class="login__container">
    <n-card :title="dictionary.title" class="ui-shadow">
      <template #header-extra>
        <router-link
          to="/"
          aria-label="Ir para página inicial"
          v-tippy="dictionary.goBack"
        >
          <Icon :size="20">
            <HomeOutline />
          </Icon>
        </router-link>
      </template>
      <n-form
        ref="formRef"
        :label-width="80"
        :model="formValue"
        :rules="rules"
        :size="size"
      >
        <n-form-item label="📧 E-mail" path="user.email">
          <n-input
            v-model:value="formValue.user.email"
            type="email"
            :placeholder="dictionary.placeholderEmail"
            ref="emailInput"
            :disabled="isRequestOngoing"
            @keydown.enter="handleValidateClick"
          />
        </n-form-item>
        <n-form-item label="🗝️ Senha" path="user.password">
          <n-input
            v-model:value="formValue.user.password"
            type="password"
            show-password-on="mousedown"
            :placeholder="dictionary.placeholderPassword"
            ref="passInput"
            :disabled="isRequestOngoing"
            autocomplete="current-password"
            @keydown.enter="handleValidateClick"
          />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-flex size="small" style="margin-bottom: 10px">
          <n-switch
            :aria-label="'Lembrar meu e-mail'"
            :disabled="isRequestOngoing"
            v-model:value="hasRemember"
          />
          <n-p style="margin: 0; cursor: pointer" @click="toggleHasRemember">
            Lembrar meu e-mail
          </n-p>
        </n-flex>
      </template>
      <template #action>
        <n-button
          type="success"
          @click="handleValidateClick"
          :aria-label="`${dictionary.submit}`"
        >
          {{ dictionary.submit }}
        </n-button>
      </template>
    </n-card>
  </n-flex>
  <GeneralFooter :hasCategories="true" :fixed="true" />
</template>

<style scoped>
.login__container {
  padding: 60px;
  align-items: center;
}
</style>

<script>
import { defineComponent, onMounted, ref, nextTick } from 'vue';
import {
  NFlex,
  NForm,
  NFormItem,
  NInput,
  NButton,
  useMessage,
  NCard,
  NSwitch,
  NP,
} from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { Icon } from '@vicons/utils';
import { HomeOutline } from '@vicons/ionicons5';
import { useUserStore } from '@/stores/user';
import { useLoadingStore } from '@/stores/loading';
import { useRouter } from 'vue-router';
import GeneralFooter from '@/components/GeneralFooter.vue';

export default defineComponent({
  setup() {
    const router = useRouter();

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.pages.Login;

    const loadingStore = useLoadingStore();
    const { stopIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const userStore = useUserStore();
    const { handleLogin } = userStore;
    const { isRequestOngoing } = storeToRefs(userStore);

    const emailInput = ref(null);
    const passInput = ref(null);

    const lsEmailKey = 'email';

    const hasRemember = ref(false);

    const message = useMessage();

    const formRef = ref(null);
    const formValue = ref({
      user: {
        email: '',
        password: '',
      },
    });
    const size = 'large';
    const rules = {
      user: {
        email: {
          required: true,
          validator(_rule, value) {
            if (!value || !value.trim('')) return false;
            const regex =
              /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            const isValid = !!String(value).toLowerCase().match(regex)?.length;
            return isValid;
          },
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        password: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: 'blur',
        },
      },
    };

    const handleValidateClick = async (e) => {
      e.preventDefault();
      formRef.value?.validate((errors) => {
        if (errors) {
          if (!formValue.value.user.email) emailInput.value.focus();
          else if (!formValue.value.user.password) passInput.value.focus();
          return message.error(currentDictionary.invalidForm);
        }
      });

      if (
        !rules.user.email.validator(null, formValue.value.user.email) ||
        !formValue.value.user.password
      ) {
        if (!rules.user.email.validator(null, formValue.value.user.email))
          emailInput.value.focus();
        else if (!formValue.value.user.password) passInput.value.focus();
        return;
      }

      const response = await handleLogin({
        email: formValue.value.user.email,
        password: formValue.value.user.password,
      });

      if (!response.status || !response.message) {
        message.error(response.message || currentDictionary.invalidLogin);
        return;
      }

      if (hasRemember.value) {
        localStorage.setItem(lsEmailKey, formValue.value.user.email);
      }

      message.success(response.message);
      nextTick(() => router.push('/admin'));
    };

    const toggleHasRemember = () => {
      hasRemember.value = !hasRemember.value;

      if (!hasRemember.value) {
        if (localStorage.getItem(lsEmailKey))
          localStorage.removeItem(lsEmailKey);
      }
    };

    onMounted(async () => {
      const emailValue = localStorage.getItem(lsEmailKey);
      if (emailValue) {
        formValue.value.user.email = emailValue;
        hasRemember.value = true;
      }

      if (isLoading.value) stopIsLoading();
    });

    return {
      formRef,
      size,
      formValue,
      rules,
      handleValidateClick,
      dictionary: currentDictionary,
      isRequestOngoing,
      emailInput,
      passInput,
      hasRemember,
      toggleHasRemember,
    };
  },
  components: {
    NFlex,
    NForm,
    NFormItem,
    NInput,
    NButton,
    NCard,
    Icon,
    HomeOutline,
    NSwitch,
    NP,
    GeneralFooter,
  },
});
</script>
