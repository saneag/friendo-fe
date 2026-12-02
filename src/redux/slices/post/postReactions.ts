import { createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import axios from 'services/axios.service';
import { getApiErrorMessage } from 'utils/apiError';
import { currentUser } from './postHelpers';
import { getPost } from './postQueries';
import {
  commentAdded,
  commentRemoved,
  commentReplaced,
  reactionApplied,
} from './postActions';

export const reactToPost = createAsyncThunk(
  'post/reactToPost',
  async (
    {
      postId,
      reactionType,
    }: { postId: string; reactionType: 'like' | 'dislike' },
    { dispatch, getState },
  ): Promise<{ ok: boolean; message?: string }> => {
    dispatch(
      reactionApplied({
        postId,
        userId: currentUser(getState).id,
        reactionType,
      }),
    );

    try {
      await axios.patch(`/react-to-post/${postId}/${reactionType}`, {});
      return { ok: true };
    } catch (error) {
      // Reload the post so the counters match whatever the server kept.
      void dispatch(getPost({ postId }));
      const message = getApiErrorMessage(
        error,
        'Something went wrong. Please try again.',
      );
      toast.error(message);
      return { ok: false, message };
    }
  },
);

export const addComment = createAsyncThunk(
  'post/addComment',
  async (
    { postId, content }: { postId: string; content: string },
    { dispatch, getState, requestId },
  ): Promise<{ ok: boolean; message?: string }> => {
    const user = currentUser(getState);
    const tempId = `temp-${requestId}`;
    const now = new Date().toISOString();

    dispatch(
      commentAdded({
        postId,
        comment: {
          id: tempId,
          postId,
          creatorId: user.id,
          content,
          creator: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            avatarUrl: user.avatarUrl,
          },
          createdAt: now,
          updatedAt: now,
        },
      }),
    );

    try {
      const response = await axios.patch(`/react-to-post/${postId}/comment`, {
        content,
      });
      if (response.data?.comment) {
        dispatch(
          commentReplaced({
            postId,
            id: tempId,
            comment: response.data.comment,
          }),
        );
      }
      return { ok: true };
    } catch (error) {
      dispatch(commentRemoved({ postId, id: tempId }));
      const message = getApiErrorMessage(
        error,
        'The comment could not be sent.',
      );
      toast.error(message);
      return { ok: false, message };
    }
  },
);
