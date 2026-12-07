import { createAsyncThunk } from '@reduxjs/toolkit';
import { FilesApi } from '../api';
import { ClientFile } from '../types/models';
import { AsyncThunkOptions } from '../types/toolkitTypes';

const NAMESPACE = 'files';

// Загрузка файла. После успеха возвращаем обновлённый список файлов клиента.
export const uploadFile = createAsyncThunk<ClientFile[], { clientId: number; file: File; interactionId?: number | null }, AsyncThunkOptions>(
  `${NAMESPACE}/uploadFile`,
  async ({ clientId, file, interactionId }, { rejectWithValue }) => {
    console.log('uploadFile вызван:', { clientId, file, interactionId });
    try {
      await FilesApi.uploadFile(clientId, file, interactionId);
      // После загрузки нужно обновить список файлов. 
      // Но у нас нет прямого метода getFilesByClientId в бэкенде.
      // Бэкенд возвращает файлы внутри клиента (GET /Clients/{id}).
      // Поэтому мы просто вернём пустой массив, а обновление клиента вызовем отдельно.
      return [];
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteFile = createAsyncThunk<ClientFile[], number, AsyncThunkOptions>(
  `${NAMESPACE}/deleteFile`,
  async (fileId, { rejectWithValue }) => {
    try {
      await FilesApi.deleteFile(fileId);
      return [];
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);