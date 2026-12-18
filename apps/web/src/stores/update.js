import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';

export const useUpdateStore = defineStore('updateState', () => {
  const updates = ref([]);
  const rawUpdates = ref([]);
  const hasError = ref(false);
  const loadingUpdates = ref(true);

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addIdOnUpdates = (updates) => {
    if (!updates?.length) return [];
    return updates.map((update) => {
      if (!update.id) update.id = update._id;
      return update;
    });
  };

  const initUpdates = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingUpdates.value = true;

      const url = `${API_URL}/updates`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingUpdates.value = false;
        isRunning = false;
        if (rawUpdates.value.length) rawUpdates.value = [];
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data.length) {
            hasError.value = true;
            loadingUpdates.value = false;
            isRunning = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawUpdates.value = addIdOnUpdates(data);
          updates.value = addIdOnUpdates(data);
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init updates (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init updates (2): `, err);
    } finally {
      loadingUpdates.value = false;
      isRunning = false;
    }
  };

  const parseUpdate = (update) => {
    try {
      const data = {
        label: update.label,
      };
      if (update.id) data.id = update.id;
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseUpdate error: ', err);
      return update;
    }
  };

  const addUpdate = async (update) => {
    const error = {
      message: 'Erro ao adicionar a atualização',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/updates`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseUpdate(update),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initUpdates();

      return {
        message: 'Atualização adicionada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error add update: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editUpdate = async (update) => {
    const error = {
      message: 'Erro ao editar a atualização',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!update.id) return error;
      const url = `${API_URL}/updates/${update.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseUpdate(update),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initUpdates();

      return {
        message: 'Atualização editada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit update: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const removeUpdate = async (update) => {
    const error = {
      message: 'Erro ao remover a atualização',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!update.id) return error;
      const url = `${API_URL}/updates/${update.id}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseUpdate(update),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initUpdates();

      return {
        message: 'Atualização deletada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error remove update: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  return {
    updates,
    hasError,
    rawUpdates,
    initUpdates,
    addUpdate,
    editUpdate,
    removeUpdate,
    loadingUpdates,
    isRequestOngoing,
  };
});
