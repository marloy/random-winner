import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface WheelState {
  participants: string[];
  winner: string | null;
  phase: "editing" | "ready" | "spinning" | "won";
  centerIndex: number;
}

const initialState: WheelState = {
  participants: [],
  winner: null,
  phase: "editing",
  centerIndex: 0,
};

const wheelSlice = createSlice({
  name: "wheel",
  initialState,
  reducers: {
    setParticipants(state, { payload }: PayloadAction<string[]>) {
      const minimum = state.participants.length === 1 ? 1 : 2;
      if (state.phase !== "editing" || payload.length < minimum) return;
      state.participants = payload;
      state.centerIndex = 2 % payload.length;
      state.phase = "ready";
    },
    editParticipants(state) {
      if (state.phase === "spinning") return;
      state.winner = null;
      state.phase = "editing";
    },
    startSpin(state) {
      if (!state.participants.length || (state.phase !== "ready" && state.phase !== "won")) return;
      state.winner = null;
      state.phase = "spinning";
    },
    finishSpin(state, { payload }: PayloadAction<number>) {
      if (state.phase !== "spinning") return;
      const winner = state.participants[payload];
      if (!winner) return;

      // Multiple entries give more chances, but only one prize per name.
      const key = winner.toLowerCase();
      const remaining: string[] = [];
      let next = 0;
      state.participants.forEach((name, index) => {
        if (name.toLowerCase() === key) return;
        if (index < payload) next++;
        remaining.push(name);
      });
      state.winner = winner;
      state.participants = remaining;
      state.centerIndex = next < remaining.length ? next : 0;
      state.phase = "won";
    },
  },
});

export const { setParticipants, editParticipants, startSpin, finishSpin } = wheelSlice.actions;
export default wheelSlice.reducer;
