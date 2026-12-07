import axios from 'axios';
import { AxiosInstance } from './axiosInstance';
import { ClientFile } from '../types/models';
import { AccessTokenKey } from '../constants/commonConstants';

const getToken = () => localStorage.getItem(AccessTokenKey) ?? '';

// Базовый URL -> .env
const BASE_URL = 'http://192.168.10.199:8080/api';

export const FilesApi = {
  downloadFile: async (fileId: number): Promise<Blob> => {
    const { axiosBlob } = AxiosInstance(getToken());
    return await axiosBlob('/Files/download', { fileId }) as Blob;
  },

  uploadFile: async (clientId: number, file: File, interactionId?: number | null): Promise<ClientFile> => {
    console.log('FilesApi.uploadFile: начало', { clientId, file, interactionId });
    const token = getToken();
    
    const formData = new FormData();
    formData.append('clientId', clientId.toString());
    if (interactionId) {
      formData.append('interactionId', interactionId.toString());
    }
    formData.append('file', file);

    // Логи для проверки
    console.log('FormData clientId:', formData.get('clientId'));
    console.log('FormData file:', formData.get('file'));

    try {
      const response = await axios.post(`${BASE_URL}/Files/upload-form`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          // Content-Type не указываем! Axios сам добавит boundary для FormData
        }
      });
      console.log('Ответ от бэкенда:', response);
      return response.data;
    } catch (error) {
      console.error('Ошибка при загрузке файла:', error);
      throw error;
    }
  },

  deleteFile: async (fileId: number): Promise<void> => {
    const { axiosPost } = AxiosInstance(getToken());
    await axiosPost('/Files/delete', { fileId }) as void;
  }
};