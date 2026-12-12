import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface WheelState {
  participants: string[];
  winnerIndex: number | null;
  isSpinning: boolean;
}

const initialState: WheelState = {
  participants: [],
  winnerIndex: null,
  isSpinning: false,
};

export const wheelSlice = createSlice({
  name: "wheel",
  initialState,
  reducers: {
    setParticipants: (state, action: PayloadAction<string[]>) => {
      state.participants = action.payload;
    },
    setWinnerIndex: (state, action: PayloadAction<number>) => {
      state.winnerIndex = action.payload;
      state.isSpinning = false;
    },
    startSpin: (state) => {
      state.winnerIndex = null;
      state.isSpinning = true;
    },
  },
});

export const { setParticipants, setWinnerIndex, startSpin } = wheelSlice.actions;
export default wheelSlice.reducer;
