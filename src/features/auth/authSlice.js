import { createSlice } from "@reduxjs/toolkit";
import { authService } from "../../services/authService";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: authService.getSession(),
    error: null,
  },
  reducers: {
    signInUser: (s, a) => {
      try {
        s.user = authService.signIn(a.payload);
        s.error = null;
      } catch (err) {
        s.error = err.message || "Sign in failed";
      }
    },
    signUpUser: (s, a) => {
      try {
        s.user = authService.signUp(a.payload);
        s.error = null;
      } catch (err) {
        s.error = err.message || "Sign up failed";
      }
    },
    signInDemo: (s) => {
      s.user = authService.signInDemoAccount();
      s.error = null;
    },
    logOutUser: (s) => {
      authService.signOut();
      s.user = null;
      s.error = null;
    },
    clearAuthError: (s) => {
      s.error = null;
    },
  },
});

export const {
  signInUser,
  signUpUser,
  signInDemo,
  logOutUser,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;
