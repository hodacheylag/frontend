import { createAsyncThunk } from '@reduxjs/toolkit';
import { AdministrationApi } from '../api';
import { UserDto } from '../types/models';
import { SetRoleRequestDto } from '../types/apiTypes';
import { AsyncThunkOptions } from '../types/toolkitTypes';

const NAMESPACE = 'administration';

export const getUsers = createAsyncThunk<UserDto[], undefined, AsyncThunkOptions>(
  `${NAMESPACE}/getUsers`,
  async (_, { rejectWithValue }) => {
    try {
      return await AdministrationApi.getUsers();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const setUserRole = createAsyncThunk<UserDto[], SetRoleRequestDto, AsyncThunkOptions>(
  `${NAMESPACE}/setUserRole`,
  async (data, { rejectWithValue }) => {
    try {
      await AdministrationApi.setUserRole(data);
      return await AdministrationApi.getUsers(); // возвращаем обновлённый список
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);