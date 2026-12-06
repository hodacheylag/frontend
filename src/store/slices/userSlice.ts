import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LoginResponseDto } from '../../types/apiTypes';
import { signIn, signUp } from '../../services/userService';
import { AccessTokenKey, RoleKey, UserNameKey } from '../../constants/commonConstants';

const NAME = 'user';

interface UserState {
  loading: boolean;
  accessToken?: string | null;
  userName?: string | null;
  role?: string | null;
  userError?: string | null;
}

const getItemFromSessionStorage = (itemKey: string) => {
  const item = localStorage.getItem(itemKey);
  return item ?? undefined;
};

const setItemToSessionStorage = (itemKey: string, value?: string | null) => {
  if (!value) {
    localStorage.removeItem(itemKey);
  } else {
    localStorage.setItem(itemKey, value);
  }
};

const initialState: UserState = {
  loading: false,
  accessToken: getItemFromSessionStorage(AccessTokenKey),
  role: getItemFromSessionStorage(RoleKey),
  userName: getItemFromSessionStorage(UserNameKey)
};

const userSlice = createSlice({
  name: NAME,
  initialState,
  reducers: {
    logOut(state) {
      state.accessToken = undefined;
      state.role = undefined;
      state.userName = undefined;
      state.loading = false;
      state.userError = undefined;
      setItemToSessionStorage(AccessTokenKey, null);
      setItemToSessionStorage(RoleKey, null);
      setItemToSessionStorage(UserNameKey, null);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload.access_token;
        state.userName = action.payload.username;
        state.role = action.payload.role;
        setItemToSessionStorage(AccessTokenKey, action.payload.access_token);
        setItemToSessionStorage(RoleKey, action.payload.role);
        setItemToSessionStorage(UserNameKey, action.payload.username);
      })
      .addCase(signUp.fulfilled, (state) => {
        state.loading = false;
        state.userError = undefined;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.userError = undefined;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.userError = action.payload;
        }
      );
  }
});

export const { logOut } = userSlice.actions;
export const userReducer = userSlice.reducer;