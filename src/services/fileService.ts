import { createAsyncThunk } from '@reduxjs/toolkit';
import { FilesApi } from '../api';
import { ClientFile } from '../types/models';
import { AsyncThunkOptions } from '../types/toolkitTypes';

const NAMESPACE = 'files';

export const uploadFile = createAsyncThunk<ClientFile[], { clientId: number; file: File; interactionId?: number | null }, AsyncThunkOptions>(
  `${NAMESPACE}/uploadFile`,
  async ({ clientId, file, interactionId }, { rejectWithValue }) => {
    try {
      await FilesApi.uploadFile(clientId, file, interactionId);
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