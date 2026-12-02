import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { toast } from 'react-toastify';

import axios from 'services/axios.service';
import { type IUserEdit } from 'shared/interfaces/IUser';
import { getApiErrorMessage } from 'utils/apiError';

export const getUserById = createAsyncThunk(
  'user/getUserById',
  async (id: string) => {
    try {
      const response = await axios.get(`/user/${encodeURIComponent(id)}`);
      return {
        visitedUser: response.data,
      };
    } catch (error) {
      if (isAxiosError(error)) {
        return {
          visitedUser: {},
        };
      }

      return {
        visitedUser: {},
      };
    }
  },
);

export const updateUser = createAsyncThunk(
  'user/updateUser',
  async (user: IUserEdit) => {
    try {
      const response = await axios.patch(`/user/updateUser`, user);
      return {
        status: response ? response.status : 500,
        user: response.data,
        isAuthenticated: true,
      };
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Your profile could not be saved.'),
      );
      if (isAxiosError(error)) {
        return {
          status: error.response ? error.response.status : 409,
          user: {},
          isAuthenticated: true,
        };
      }

      return {
        status: 500,
        user: {},
        isAuthenticated: true,
      };
    }
  },
);

export const addUserAvatar = createAsyncThunk(
  'user/addUserAvatar',
  async (formData: FormData) => {
    try {
      const response = await axios.post('/user/userAvatar', formData);
      return {
        url: response.data.url,
      };
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'The avatar could not be uploaded.'),
      );
      return {
        url: '',
      };
    }
  },
);

export const deleteUserAvatar = createAsyncThunk(
  'user/deleteUserAvatar',
  async (filePath: string) => {
    try {
      const fileName = filePath.split('uploads/')[1]?.split('/').pop();
      await axios.delete(`/user/userAvatar/${fileName}`);
      return {
        url: '',
      };
    } catch {
      return {
        status: 500,
      };
    }
  },
);
