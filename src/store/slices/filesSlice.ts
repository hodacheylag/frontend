import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ClientFile } from '../../types/models';
import { uploadFile, deleteFile } from '../../services/fileService';

const NAME = 'files';

interface FilesState {
  files: ClientFile[];
  loading: boolean;
  filesError?: string | null;
}

const initialState: FilesState = {
  files: [],
  loading: false,
  filesError: undefined
};

const filesSlice = createSlice({
  name: NAME,
  initialState,
  reducers: {
    setFiles: (state, action: PayloadAction<ClientFile[]>) => {
      state.files = action.payload;
    },
    clearFiles: (state) => {
      state.files = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadFile.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteFile.fulfilled, (state) => {
        state.loading = false;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.filesError = undefined;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.filesError = action.payload;
        }
      );
  }
});

export const { setFiles, clearFiles } = filesSlice.actions;
export const filesReducer = filesSlice.reducer;