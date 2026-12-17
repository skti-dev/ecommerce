import { ref } from 'vue';
import { API_URL, UPLOADS_URL } from '@/constants/variables';

export function useFileUpload() {
  const isUploading = ref(false);
  const uploadError = ref(null);

  const uploadFile = async (file) => {
    isUploading.value = true;
    uploadError.value = null;

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/images/upload`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const data = await response.json();
      return response.ok ? data : { error: data.message };
    } catch (error) {
      uploadError.value = error;
      return { error: 'Erro ao enviar a imagem' };
    } finally {
      isUploading.value = false;
    }
  };

  const deleteFile = (filename) => {
    if (!filename) return;
    return fetch(`${API_URL}/images/delete/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
  };

  const getUrl = (path) => `${UPLOADS_URL}/${path}`;

  return {
    isUploading,
    uploadError,
    uploadFile,
    deleteFile,
    getUrl,
  };
}
