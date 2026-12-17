import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';

export const useUserStore = defineStore('userState', () => {
  const user = ref({});
  const isRequestOngoing = ref(false);

  const isLoggedIn = async () => {
    try {
      const url = `${API_URL}/login/active-session`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();
      if (!data.user) {
        return false;
      }

      if (user.value?._id !== data.user._id) user.value = data.user;
      return true;
    } catch (err) {
      return false;
    }
  };

  const parseUser = (user) => {
    try {
      const data = {
        email: user.email,
        password: user.password,
      };
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseUser error: ', err);
      return user;
    }
  };

  const handleLogin = async (credentials) => {
    const error = {
      message: 'Erro na verificação do usuário',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/login/auth`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: parseUser(credentials),
      });

      const data = await response.json();
      if (!response.ok) return { message: data.message, status: false };
      if (!data.user?._id) {
        return {
          message: 'Usuário não encontrado',
          status: false,
        };
      }

      user.value = data.user;

      return {
        message: 'Usuário logado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error handle login: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const handleLogout = () => {
    try {
      const url = `${API_URL}/login/logout`;
      fetch(url, {
        method: 'POST',
        credentials: 'include',
      });

      user.value = {};
    } catch (err) {
      console.error('Error handle logout: ', err);
      user.value = {};
    }
  };

  return {
    user,
    isLoggedIn,
    handleLogout,
    handleLogin,
    isRequestOngoing,
  };
});
