import { AxiosInstance } from './axiosInstance';
import { ClientFile } from '../types/models';
import { AccessTokenKey } from '../constants/commonConstants';

const getToken = () => localStorage.getItem(AccessTokenKey) ?? '';

export const FilesApi = {
  // POST с телом { fileId }
  downloadFile: async (fileId: number): Promise<Blob> => {
    const { axiosBlob } = AxiosInstance(getToken());
    return await axiosBlob('/Files/download', { fileId }) as Blob;
  },

  // multipart/form-data
  uploadFile: async (clientId: number, file: File, interactionId?: number | null): Promise<ClientFile> => {
    const token = getToken();
    const formData = new FormData();
    formData.append('clientId', clientId.toString());
    if (interactionId) {
      formData.append('interactionId', interactionId.toString());
    }
    formData.append('file', file);

    // multipart/form-data -> axios
    // Content-Type: application/json
    const axios = require('axios');
    const response = await axios.post('http://192.168.10.199:8080/api/Files/upload-form', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        // Content-Type не указываем, axios сам поставит multipart/form-data с boundary
      }
    });
    return response.data;
  },

  // удаление
  deleteFile: async (fileId: number): Promise<void> => {
    const { axiosPost } = AxiosInstance(getToken());
    await axiosPost('/Files/delete', { fileId }) as void;
  }
};