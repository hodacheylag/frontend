import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserDto } from '../../types/models';
import { getUsers, setUserRole } from '../../services/administrationService';

const NAME = 'administration';

interface AdministrationState {
  users: UserDto[];
  loading: boolean;
  adminError?: string | null;
}

const initialState: AdministrationState = {
  users: [],
  loading: false,
  adminError: undefined
};

const administrationSlice = createSlice({
  name: NAME,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getUsers.fulfilled, (state, action) => {
        state.users = action.payload;
        state.loading = false;
        state.adminError = undefined;
      })
      .addCase(setUserRole.fulfilled, (state, action) => {
        state.users = action.payload;
        state.loading = false;
        state.adminError = undefined;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.adminError = undefined;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.adminError = action.payload;
        }
      );
  }
});

export const administrationReducer = administrationSlice.reducer;