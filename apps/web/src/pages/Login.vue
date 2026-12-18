<template>
  <n-flex justify="center" class="login__container">
    <n-card :title="dictionary.title" class="login__card ui-shadow">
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
        id="login-form"
        ref="formRef"
        :model="formValue"
        :rules="rules"
        size="large"
        @submit.prevent="handleSubmit"
      >
        <section
          v-if="demo.enabled"
          class="login__demo"
          aria-labelledby="login-demo-title"
        >
          <p id="login-demo-title" class="login__demo-title">
            <Icon :size="18" aria-hidden="true"><Flask /></Icon>
            Conheça o painel de demonstração
          </p>
          <dl class="login__demo-list">
            <div>
              <dt>E-mail</dt>
              <dd><code>{{ demo.email }}</code></dd>
            </div>
            <div>
              <dt>Senha</dt>
              <dd><code>{{ demo.password }}</code></dd>
            </div>
          </dl>
          <p class="login__demo-note">
            Pode criar, editar e apagar: tudo volta ao original todo dia às
            {{ demo.resetTime }}<template v-if="zoneLabel">
              ({{ zoneLabel }})</template
            >.
          </p>
          <n-button
            type="success"
            secondary
            block
            :loading="isRequestOngoing && isDemoLogin"
            :disabled="isRequestOngoing"
            @click="enterAsVisitor"
          >
            <template #icon>
              <Icon><LoginIcon /></Icon>
            </template>
            Entrar como visitante
          </n-button>
        </section>
        <n-alert
          v-if="loginError"
          type="error"
          class="login__error"
          :title="loginError"
        />
        <n-form-item
          label="E-mail"
          path="user.email"
          :label-props="{ for: 'login-email' }"
        >
          <n-input
            v-model:value="formValue.user.email"
            placeholder="nome@exemplo.com"
            :input-props="{
              id: 'login-email',
              type: 'email',
              autocomplete: 'username',
            }"
            :disabled="isRequestOngoing"
          />
        </n-form-item>
        <n-form-item
          label="Senha"
          path="user.password"
          :label-props="{ for: 'login-password' }"
        >
          <n-input
            v-model:value="formValue.user.password"
            type="password"
            show-password-on="click"
            :placeholder="dictionary.placeholderPassword"
            ref="passInput"
            :disabled="isRequestOngoing"
            :input-props="{
              id: 'login-password',
              autocomplete: 'current-password',
            }"
          />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-flex size="small" align="center">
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
          size="large"
          attr-type="submit"
          form="login-form"
          :loading="isRequestOngoing"
        >
          {{ dictionary.submit }}
        </n-button>
      </template>
    </n-card>
  </n-flex>
  <GeneralFooter :hasCategories="true" />
</template>

<style scoped>
.login__container {
  min-height: 60svh;
  padding: 40px 15px;
  align-items: center;
}

.login__card {
  width: 100%;
  max-width: 400px;
  height: auto;
  margin: 0 auto;
}

.login__card :deep(.n-card__content) {
  padding-bottom: 5px;
}

.login__card :deep(.n-card__action) {
  display: flex;
  justify-content: flex-end;
}

.login__demo {
  margin-bottom: 20px;
  padding: 14px 16px 16px;
  border: 1px solid rgba(24, 160, 88, 0.3);
  border-radius: 6px;
  background-color: rgba(24, 160, 88, 0.06);
}

:root[data-theme='dark'] .login__demo {
  border-color: rgba(99, 226, 183, 0.25);
  background-color: rgba(99, 226, 183, 0.06);
}

.login__demo-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 10px;
  font-weight: 600;
  color: var(--primary-color);
}

.login__demo-list {
  display: grid;
  gap: 6px;
  margin: 0 0 10px;
}

.login__demo-list > div {
  display: flex;
  flex-wrap: wrap;
  gap: 0 8px;
}

.login__demo-list dt {
  min-width: 52px;
  opacity: 0.75;
}

.login__demo-list dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}

.login__demo-list code {
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 13px;
  user-select: all;
}

.login__demo-note {
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.45;
  opacity: 0.85;
}

.login__error {
  margin-bottom: 16px;
}

.login__card :deep(.n-form-item-feedback-wrapper) {
  padding-bottom: 8px;
}
</style>

<script>
import { defineComponent, onMounted, ref, nextTick, watch } from 'vue';
import {
  NAlert,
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
import { Flask, Login as LoginIcon } from '@vicons/tabler';
import { useDemoStore } from '@/stores/demo';
import { useUserStore } from '@/stores/user';
import { useLoadingStore } from '@/stores/loading';
import { useRouter } from 'vue-router';
import { useFormValidation } from '@/composables/useFormValidation';
import { email, filled } from '@/constants/validators';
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

    const passInput = ref(null);

    const demoStore = useDemoStore();
    const { demo, zoneLabel } = storeToRefs(demoStore);
    demoStore.loadDemo();

    const lsEmailKey = 'email';

    const hasRemember = ref(false);

    const message = useMessage();

    const formValue = ref({
      user: {
        email: '',
        password: '',
      },
    });
    const { formRef, rules, validate } = useFormValidation({
      'user.email': email,
      'user.password': filled('Informe sua senha'),
    });

    // Recusa da API: vale para o par e-mail e senha, até um deles mudar.
    const loginError = ref('');
    watch(
      formValue,
      () => {
        loginError.value = '';
      },
      { deep: true }
    );

    const isDemoLogin = ref(false);

    const handleSubmit = async () => {
      if (isRequestOngoing.value || !(await validate())) return;
      isDemoLogin.value =
        demo.value.enabled &&
        formValue.value.user.email.trim() === demo.value.email;

      loginError.value = '';
      const response = await handleLogin({
        email: formValue.value.user.email.trim(),
        password: formValue.value.user.password,
      });
      if (response.stopped) return;

      if (!response.status) {
        loginError.value = response.message || currentDictionary.invalidForm;
        await nextTick();
        passInput.value?.focus();
        return;
      }

      if (hasRemember.value) {
        localStorage.setItem(lsEmailKey, formValue.value.user.email);
      }

      message.success(response.message);
      nextTick(() => router.push('/admin'));
    };

    // Preenche com a conta de visitante e entra.
    const enterAsVisitor = () => {
      formValue.value.user.email = demo.value.email;
      formValue.value.user.password = demo.value.password;
      handleSubmit();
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
      formValue,
      rules,
      handleSubmit,
      loginError,
      dictionary: currentDictionary,
      isRequestOngoing,
      passInput,
      hasRemember,
      toggleHasRemember,
      demo,
      zoneLabel,
      isDemoLogin,
      enterAsVisitor,
    };
  },
  components: {
    NAlert,
    NFlex,
    NForm,
    NFormItem,
    NInput,
    NButton,
    NCard,
    Icon,
    HomeOutline,
    Flask,
    LoginIcon,
    NSwitch,
    NP,
    GeneralFooter,
  },
});
</script>
