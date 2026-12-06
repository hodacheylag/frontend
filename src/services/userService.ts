import { createAsyncThunk } from '@reduxjs/toolkit';
import { AuthApi } from '../api';
import { LoginRequestDto, LoginResponseDto, RegistrationRequestDto } from '../types/apiTypes';
import { AsyncThunkOptions } from '../types/toolkitTypes';

const NAMESPACE = 'user';

export const signIn = createAsyncThunk<LoginResponseDto, LoginRequestDto, AsyncThunkOptions>(
  `${NAMESPACE}/signIn`,
  async (loginData, { rejectWithValue }) => {
    try {
      return await AuthApi.signIn(loginData);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const signUp = createAsyncThunk<void, RegistrationRequestDto, AsyncThunkOptions>(
  `${NAMESPACE}/signUp`,
  async (registrationData, { rejectWithValue }) => {
    try {
      await AuthApi.signUp(registrationData);
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);