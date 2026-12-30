import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: null,
  reducers: {
    addUser: {
      reducer: (state, action) => action.payload,
      // Keeps only the serializable fields of a Firebase user
      prepare: ({ uid, email, displayName, emailVerified }) => ({
        payload: { uid, email, displayName, emailVerified },
      }),
    },
    removeUser: () => null,
  },
});

export const { addUser, removeUser } = userSlice.actions;
export default userSlice.reducer;
