import { createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';

import axios from 'services/axios.service';
import { getApiErrorMessage } from 'utils/apiError';
import { type RootState } from '../../store';
import { currentUser, findPost } from './postHelpers';
import { getPost } from './postQueries';
import {
  postAdded,
  postRemoved,
  postReplaced,
  postRestored,
} from './postActions';

type NewPost = { title: string; content: string; image?: string };

// The post shows up right away under a temporary id until the server answers.
const createPostOptimistically = async (
  route: string,
  newPost: NewPost,
  {
    dispatch,
    getState,
    requestId,
  }: {
    dispatch: (action: unknown) => unknown;
    getState: () => unknown;
    requestId: string;
  },
): Promise<{ status: number } | null> => {
  const user = currentUser(getState);
  const tempId = `temp-${requestId}`;
  const now = new Date().toISOString();

  dispatch(
    postAdded({
      id: tempId,
      title: newPost.title,
      content: newPost.content,
      image: newPost.image ?? '',
      creatorId: user.id,
      creator: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },
      reactions: [],
      comments: [],
      numberOfLikes: 0,
      numberOfDislikes: 0,
      numberOfComments: 0,
      createdAt: now,
      updatedAt: now,
      isPending: true,
    }),
  );

  try {
    const response = await axios.post(route, newPost);
    if (response.data?.post) {
      dispatch(
        postReplaced({
          id: tempId,
          post: { ...response.data.post, clientKey: tempId },
        }),
      );
    }
    return { status: response.status as number };
  } catch (error) {
    dispatch(postRemoved(tempId));
    toast.error(getApiErrorMessage(error, 'The post could not be created.'));
    return null;
  }
};

export const createBasicPost = createAsyncThunk(
  'post/createBasicPost',
  ({ title, content }: { title: string; content: string }, thunkApi) =>
    createPostOptimistically('/create-post', { title, content }, thunkApi),
);

export const createPostWithImage = createAsyncThunk(
  'post/createPostWithImage',
  (
    {
      title,
      content,
      image,
    }: { title: string; content: string; image: string },
    thunkApi,
  ) =>
    createPostOptimistically(
      '/create-post-with-image',
      { title, content, image },
      thunkApi,
    ),
);

export const editPost = createAsyncThunk(
  'post/editPost',
  async (
    {
      postId,
      title,
      content,
      image,
    }: { postId: string; title: string; content: string; image: string },
    { dispatch, getState, rejectWithValue },
  ) => {
    const index = findPost(getState, postId);
    const previous =
      index === -1
        ? undefined
        : (getState() as RootState).postReducer.posts[index];

    dispatch(
      postReplaced({
        id: postId,
        post: previous && {
          ...previous,
          title,
          content,
          image,
          updatedAt: new Date().toISOString(),
        },
      }),
    );

    try {
      await axios.patch(`/update-post/${postId}`, { title, content, image });
      // The server sanitises the content, so pick up its version quietly.
      void dispatch(getPost({ postId }));
      return { status: 200 };
    } catch (error) {
      dispatch(postReplaced({ id: postId, post: previous }));
      toast.error(getApiErrorMessage(error, 'The post could not be saved.'));
      return rejectWithValue({
        status: isAxiosError(error) ? error.response?.status : 500,
      });
    }
  },
);

export const deletePost = createAsyncThunk(
  'post/deletePost',
  async (postId: string, { dispatch, getState }) => {
    const index = findPost(getState, postId);
    const post =
      index === -1
        ? undefined
        : (getState() as RootState).postReducer.posts[index];

    dispatch(postRemoved(postId));

    try {
      const response = await axios.delete(`/delete-post/${postId}`);

      return {
        status: response.status,
      };
    } catch (error) {
      if (post) dispatch(postRestored({ post, index }));
      toast.error(getApiErrorMessage(error, 'The post could not be deleted.'));
      return {};
    }
  },
);
