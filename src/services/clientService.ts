import { createAsyncThunk } from '@reduxjs/toolkit';
import { ClientsApi } from '../api';
import { Client } from '../types/models';
import { AddClientRequestDto, UpdateClientRequestDto } from '../types/apiTypes';
import { AsyncThunkOptions } from '../types/toolkitTypes';

const NAMESPACE = 'clients';

export const getClients = createAsyncThunk<Client[], undefined, AsyncThunkOptions>(
  `${NAMESPACE}/getClients`,
  async (_, { rejectWithValue }) => {
    try {
      return await ClientsApi.getClients();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const addClient = createAsyncThunk<Client[], AddClientRequestDto, AsyncThunkOptions>(
  `${NAMESPACE}/addClient`,
  async (data, { rejectWithValue }) => {
    try {
      await ClientsApi.addClient(data);
      return await ClientsApi.getClients();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const editClient = createAsyncThunk<Client[], { id: number; data: UpdateClientRequestDto }, AsyncThunkOptions>(
  `${NAMESPACE}/editClient`,
  async ({ id, data }, { rejectWithValue }) => {
    try {
      await ClientsApi.editClient(id, data);
      return await ClientsApi.getClients();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteClient = createAsyncThunk<Client[], number, AsyncThunkOptions>(
  `${NAMESPACE}/deleteClient`,
  async (id, { rejectWithValue }) => {
    try {
      await ClientsApi.deleteClient(id);
      return await ClientsApi.getClients();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const getClientById = createAsyncThunk<Client, number, AsyncThunkOptions>(
  `${NAMESPACE}/getClientById`,
  async (id, { rejectWithValue }) => {
    try {
      return await ClientsApi.getClientById(id);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);