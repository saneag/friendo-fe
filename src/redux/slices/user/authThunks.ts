import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';

import axios from 'services/axios.service';
import {
  type IUserRegister,
  type IUserResponse,
} from 'shared/interfaces/IUser';
import { getApiErrorMessage } from 'utils/apiError';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A restarting API (no response or a gateway error) is retried instead of ending the session.
async function withRetry<T>(request: () => Promise<T>, attempts = 4) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      const isTransient =
        isAxiosError(error) &&
        (!error.response || [502, 503, 504].includes(status as number));
      if (!isTransient || attempt >= attempts) throw error;
      await wait(attempt * 500);
    }
  }
}

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }) => {
    try {
      // The API stores the session in HttpOnly cookies; this code never sees a token.
      const response = await axios.post('/user/login', credentials);

      const userResponse = await axios.get('/user');

      return {
        isAuthenticated: true,
        status: response ? response.status : 401,
        user: userResponse.data,
      };
    } catch (error) {
      if (isAxiosError(error)) {
        return {
          isAuthenticated: false,
          status: error.response ? error.response.status : 401,
          message: getApiErrorMessage(error, ''),
        };
      }

      return {
        isAuthenticated: false,
        status: 401,
      };
    }
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (credentials: IUserRegister) => {
    try {
      const response = await axios.post('/user/register', credentials);
      return {
        isAuthenticated: false,
        status: response ? response.status : 500,
      };
    } catch (error) {
      if (isAxiosError(error)) {
        return {
          isAuthenticated: false,
          status: error.response ? error.response.status : 401,
          message: getApiErrorMessage(error, ''),
        };
      }

      return {
        isAuthenticated: false,
        status: 500,
      };
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    const response = await axios.post('/user/logout');

    return {
      isAuthenticated: false,
      status: response ? response.status : 500,
    };
  } catch (error) {
    if (isAxiosError(error)) {
      return {
        isAuthenticated: false,
        status: error.response ? error.response.status : 401,
      };
    }

    return {
      isAuthenticated: false,
      status: 500,
    };
  }
});

export const getUser = createAsyncThunk('auth/getUser', async () => {
  try {
    // The session lives in HttpOnly cookies, so the only way to know is to ask the API.
    // An expired access token is renewed automatically by the axios service.
    const response = await withRetry(() => axios.get('/user'));

    return {
      isAuthenticated: true,
      userStatus: response.status,
      user: response.data,
    };
  } catch (error) {
    if (isAxiosError(error)) {
      return {
        isAuthenticated: false,
        // No response means the API is unreachable: show a server error, not the login page.
        userStatus: error.response ? error.response.status : 503,
        user: {} as IUserResponse,
      };
    }

    return {
      isAuthenticated: false,
      userStatus: 500,
      user: {} as IUserResponse,
    };
  }
});
