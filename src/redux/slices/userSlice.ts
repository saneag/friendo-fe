import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { type IUserResponse } from 'shared/interfaces/IUser';
import { getUser, login, logout, register } from './user/authThunks';
import {
  addUserAvatar,
  deleteUserAvatar,
  getUserById,
  updateUser,
} from './user/profileThunks';

export {
  addUserAvatar,
  deleteUserAvatar,
  getUser,
  getUserById,
  login,
  logout,
  register,
  updateUser,
};

const initialState = {
  status: 200,
  userStatus: 200,
  isAuthenticated: false,
  user: {} as IUserResponse,
  visitedUser: {} as IUserResponse,
  // The profile as it was before each unconfirmed update, by request id.
  rollbacks: {} as Record<string, IUserResponse>,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = 200;
    },
    // The API refused to renew the session, so the user has to sign in again.
    sessionExpired: (state) => {
      state.isAuthenticated = false;
      state.user = {} as IUserResponse;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(
      getUser.fulfilled,
      (
        state,
        action: PayloadAction<{
          isAuthenticated: boolean;
          userStatus: number;
          user: IUserResponse;
        }>,
      ) => {
        state.user = action.payload.user;
        state.userStatus = action.payload.userStatus;
        state.isAuthenticated = action.payload.isAuthenticated;
      },
    );
    builder.addCase(getUserById.pending, (state) => {
      state.visitedUser = {} as IUserResponse;
    });
    builder.addCase(getUserById.fulfilled, (state, action) => {
      state.visitedUser = action.payload.visitedUser;
    });
    builder.addCase(logout.fulfilled, (state, action) => {
      state.isAuthenticated = action.payload.isAuthenticated;
      state.user = {} as IUserResponse;
    });
    builder.addCase(login.fulfilled, (state, action) => {
      state.isAuthenticated = action.payload.isAuthenticated;
      state.user = action.payload.user || ({} as IUserResponse);
    });
    // The new profile shows immediately and is undone if the server refuses it.
    builder.addCase(updateUser.pending, (state, action) => {
      state.rollbacks[action.meta.requestId] = state.user;
      state.user = { ...state.user, ...action.meta.arg };
    });
    builder.addCase(updateUser.fulfilled, (state, action) => {
      state.status = action.payload.status;
      const previous = state.rollbacks[action.meta.requestId];
      delete state.rollbacks[action.meta.requestId];
      if (action.payload.status >= 200 && action.payload.status < 300) {
        state.user = action.payload.user as IUserResponse;
      } else if (previous) {
        state.user = previous;
      }
    });
  },
});

export const { resetStatus, sessionExpired } = userSlice.actions;

export default userSlice.reducer;
