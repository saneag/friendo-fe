import { type RootState } from '../../store';

export const currentUser = (getState: () => unknown) =>
  (getState() as RootState).userReducer.user;

export const findPost = (getState: () => unknown, postId: string) =>
  (getState() as RootState).postReducer.posts.findIndex(
    (post) => post.id === postId,
  );
