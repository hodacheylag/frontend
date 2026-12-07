import { createAsyncThunk } from '@reduxjs/toolkit';
import { InteractionsApi } from '../api';
import { Interaction } from '../types/models';
import { AddInteractionRequestDto, UpdateInteractionRequestDto } from '../types/apiTypes';
import { AsyncThunkOptions } from '../types/toolkitTypes';

const NAMESPACE = 'interactions';

export const getClientInteractions = createAsyncThunk<Interaction[], number, AsyncThunkOptions>(
  `${NAMESPACE}/getClientInteractions`,
  async (clientId, { rejectWithValue }) => {
    try {
      return await InteractionsApi.getClientInteractions(clientId);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const addInteraction = createAsyncThunk<Interaction[], AddInteractionRequestDto, AsyncThunkOptions>(
  `${NAMESPACE}/addInteraction`,
  async (data, { rejectWithValue }) => {
    try {
      await InteractionsApi.addInteraction(data);
      return await InteractionsApi.getClientInteractions(data.clientId);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const editInteraction = createAsyncThunk<Interaction[], { id: number; clientId: number; data: UpdateInteractionRequestDto }, AsyncThunkOptions>(
  `${NAMESPACE}/editInteraction`,
  async ({ id, clientId, data }, { rejectWithValue }) => {
    try {
      await InteractionsApi.editInteraction(id, data);
      return await InteractionsApi.getClientInteractions(clientId);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteInteraction = createAsyncThunk<Interaction[], { id: number; clientId: number }, AsyncThunkOptions>(
  `${NAMESPACE}/deleteInteraction`,
  async ({ id, clientId }, { rejectWithValue }) => {
    try {
      await InteractionsApi.deleteInteraction(id);
      return await InteractionsApi.getClientInteractions(clientId);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);