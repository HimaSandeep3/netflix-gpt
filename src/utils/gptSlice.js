import { createSlice } from "@reduxjs/toolkit";
import { removeUser } from "./userSlice";

const initialState = {
  showGPTSearch: false,
  results: null, // [{ title, movies }]
};

const gptSlice = createSlice({
  name: "gpt",
  initialState,
  reducers: {
    toggleGPTSearchView: (state) => {
      state.showGPTSearch = !state.showGPTSearch;
      state.results = null;
    },
    setGPTResults: (state, action) => {
      state.results = action.payload;
    },
  },
  extraReducers: (builder) => builder.addCase(removeUser, () => initialState),
});

export const { toggleGPTSearchView, setGPTResults } = gptSlice.actions;
export default gptSlice.reducer;
