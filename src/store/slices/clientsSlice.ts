import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Client } from '../../types/models';
import { getClients, addClient, editClient, deleteClient, getClientById } from '../../services/clientService';

const NAME = 'clients';

interface ClientsState {
  clients: Client[];
  loading: boolean;
  clientsError?: string | null;
}

const initialState: ClientsState = {
  clients: [],
  loading: false,
  clientsError: undefined
};

const clientsSlice = createSlice({
  name: NAME,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getClients.fulfilled, (state, action) => {
        state.clients = action.payload;
        state.loading = false;
        state.clientsError = undefined;
      })
      .addCase(addClient.fulfilled, (state, action) => {
        state.clients = action.payload;
        state.loading = false;
        state.clientsError = undefined;
      })
      .addCase(editClient.fulfilled, (state, action) => {
        state.clients = action.payload;
        state.loading = false;
        state.clientsError = undefined;
      })
      .addCase(deleteClient.fulfilled, (state, action) => {
        state.clients = action.payload;
        state.loading = false;
        state.clientsError = undefined;
      })
      .addCase(getClientById.fulfilled, (state, action) => {
        const index = state.clients.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.clients[index] = action.payload;
        } else {
          state.clients.push(action.payload);
        }
        state.loading = false;
        state.clientsError = undefined;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.clientsError = undefined;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.clientsError = action.payload;
        }
      );
  }
});

export const clientsReducer = clientsSlice.reducer;