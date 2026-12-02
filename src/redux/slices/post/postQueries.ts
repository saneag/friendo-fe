import { createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';

import axios from 'services/axios.service';
import { getApiErrorMessage } from 'utils/apiError';

type Post = {
  limit: number;
  page: number;
  search: string;
  creatorId?: string;
};

export const getPosts = createAsyncThunk(
  'post/getPosts',
  async ({ limit, page, search, creatorId }: Post) => {
    try {
      const response = await axios.get(
        `/get-posts?limit=${limit}&page=${page}&search=${encodeURIComponent(search)}${creatorId ? `&creatorId=${encodeURIComponent(creatorId)}` : ''}`,
      );

      return {
        posts: response.data.posts,
        totalPostsNumber: response.data.totalPostsNumber,
        status: response.status as number,
      };
    } catch (error) {
      if (isAxiosError(error)) {
        if (error.response && error.response.status < 500) {
          toast.error(
            getApiErrorMessage(error, 'The posts could not be loaded.'),
          );
        }
        return {
          posts: [],
          totalPostsNumber: 0,
          status: error.response?.status ?? 500,
        };
      }

      return {
        posts: [],
        totalPostsNumber: 0,
        status: 500,
      };
    }
  },
);

export const getPost = createAsyncThunk(
  'post/getPost',
  async ({ postId }: { postId: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/get-post/${postId}`);

      return {
        post: response.data.post,
        status: response.status,
      };
    } catch (error) {
      if (isAxiosError(error)) {
        return rejectWithValue({
          post: null,
          status: error.response?.status,
        });
      }

      return rejectWithValue({
        post: null,
        status: 500,
      });
    }
  },
);

export const addPostImage = createAsyncThunk(
  'post/addPostImage',
  async (formData: FormData) => {
    try {
      const response = await axios.post('/post/postImage', formData);
      return {
        url: response.data.url,
      };
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'The image could not be uploaded.'),
      );
      return {};
    }
  },
);

export const deletePostImage = createAsyncThunk(
  'post/deletePostImage',
  async (filePath: string) => {
    try {
      const fileName = filePath.split('uploads/')[1]?.split('/').pop();
      await axios.delete(`/post/postImage/${fileName}`);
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
