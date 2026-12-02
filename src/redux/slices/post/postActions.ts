import { createAction } from '@reduxjs/toolkit';

import { type IPostExtended } from 'shared/interfaces/IPost';
import { type IComment } from 'shared/interfaces/IComment';

export const resetPosts = createAction('post/resetPosts');
export const postAdded = createAction<IPostExtended>('post/postAdded');
// Swaps a post for another version of itself, or drops it when none is given.
export const postReplaced = createAction<{ id: string; post?: IPostExtended }>(
  'post/postReplaced',
);
export const postRemoved = createAction<string>('post/postRemoved');
export const postRestored = createAction<{
  post: IPostExtended;
  index: number;
}>('post/postRestored');
export const reactionApplied = createAction<{
  postId: string;
  userId: string;
  reactionType: 'like' | 'dislike';
}>('post/reactionApplied');
export const commentAdded = createAction<{
  postId: string;
  comment: IComment;
}>('post/commentAdded');
export const commentReplaced = createAction<{
  postId: string;
  id: string;
  comment: IComment;
}>('post/commentReplaced');
export const commentRemoved = createAction<{ postId: string; id: string }>(
  'post/commentRemoved',
);
