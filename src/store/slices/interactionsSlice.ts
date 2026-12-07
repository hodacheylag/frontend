import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Interaction } from '../../types/models';
import { getClientInteractions, addInteraction, editInteraction, deleteInteraction } from '../../services/interactionService';

const NAME = 'interactions';

interface InteractionsState {
  interactions: Interaction[];
  loading: boolean;
  interactionsError?: string | null;
}

const initialState: InteractionsState = {
  interactions: [],
  loading: false,
  interactionsError: undefined
};

const interactionsSlice = createSlice({
  name: NAME,
  initialState,
  reducers: {
    clearInteractions: (state) => {
      state.interactions = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getClientInteractions.fulfilled, (state, action) => {
        state.interactions = action.payload;
        state.loading = false;
        state.interactionsError = undefined;
      })
      .addCase(addInteraction.fulfilled, (state, action) => {
        state.interactions.push(action.payload); // <-- добавляем, а не заменяем
        state.loading = false;
      })
      .addCase(editInteraction.fulfilled, (state, action) => {
        state.interactions = action.payload;
        state.loading = false;
      })
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.interactions = action.payload;
        state.loading = false;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.interactionsError = undefined;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.interactionsError = action.payload;
        }
      );
  }
});

export const { clearInteractions } = interactionsSlice.actions;
export const interactionsReducer = interactionsSlice.reducer;