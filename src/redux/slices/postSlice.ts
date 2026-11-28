import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import axios from 'services/axios.service';
import { isAxiosError } from 'axios';
import { type IPostExtended } from 'shared/interfaces/IPost';
import { type IComment } from 'shared/interfaces/IComment';
import { getApiErrorMessage } from 'utils/apiError';
import { type RootState } from '../store';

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

const currentUser = (getState: () => unknown) =>
  (getState() as RootState).userReducer.user;

const findPost = (getState: () => unknown, postId: string) =>
  (getState() as RootState).postReducer.posts.findIndex(
    (post) => post.id === postId,
  );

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

const initialState = {
  posts: [] as IPostExtended[],
  totalPostsNumber: 0,
  loadedPages: 0,
  status: 200,
};

const recount = (post: IPostExtended) => {
  post.numberOfLikes = post.reactions.filter(
    (reaction) => reaction.like,
  ).length;
  post.numberOfDislikes = post.reactions.filter(
    (reaction) => reaction.dislike,
  ).length;
  post.numberOfComments = post.comments.length;
};

const postSlice = createSlice({
  name: 'post',
  initialState,
  reducers: {
    resetPosts: (state) => {
      state.posts = [];
      state.totalPostsNumber = 0;
      state.loadedPages = 0;
      state.status = 200;
    },
    postAdded: (state, action: PayloadAction<IPostExtended>) => {
      state.posts.unshift(action.payload);
      state.totalPostsNumber += 1;
    },
    // Swaps a post for another version of itself, or drops it when none is given.
    postReplaced: (
      state,
      action: PayloadAction<{ id: string; post?: IPostExtended }>,
    ) => {
      const index = state.posts.findIndex(
        (post) => post.id === action.payload.id,
      );
      if (index !== -1 && action.payload.post) {
        state.posts[index] = action.payload.post;
      }
    },
    postRemoved: (state, action: PayloadAction<string>) => {
      const before = state.posts.length;
      state.posts = state.posts.filter((post) => post.id !== action.payload);
      if (state.posts.length < before) state.totalPostsNumber -= 1;
    },
    postRestored: (
      state,
      action: PayloadAction<{ post: IPostExtended; index: number }>,
    ) => {
      if (state.posts.some((post) => post.id === action.payload.post.id))
        return;
      state.posts.splice(action.payload.index, 0, action.payload.post);
      state.totalPostsNumber += 1;
    },
    // Same rules as the server: repeat to undo, other kind to switch.
    reactionApplied: (
      state,
      action: PayloadAction<{
        postId: string;
        userId: string;
        reactionType: 'like' | 'dislike';
      }>,
    ) => {
      const { postId, userId, reactionType } = action.payload;
      const post = state.posts.find((item) => item.id === postId);
      if (!post) return;

      const existing = post.reactions.find(
        (reaction) => reaction.userId === userId,
      );
      const sameKind = existing?.[reactionType];
      post.reactions = post.reactions.filter(
        (reaction) => reaction.userId !== userId,
      );
      if (!sameKind) {
        post.reactions.push({
          id: existing?.id ?? `temp-${userId}`,
          userId,
          like: reactionType === 'like',
          dislike: reactionType === 'dislike',
        });
      }
      recount(post);
    },
    commentAdded: (
      state,
      action: PayloadAction<{ postId: string; comment: IComment }>,
    ) => {
      const post = state.posts.find(
        (item) => item.id === action.payload.postId,
      );
      if (!post) return;
      post.comments.unshift(action.payload.comment);
      recount(post);
    },
    commentReplaced: (
      state,
      action: PayloadAction<{ postId: string; id: string; comment: IComment }>,
    ) => {
      const post = state.posts.find(
        (item) => item.id === action.payload.postId,
      );
      const index = post?.comments.findIndex(
        (comment) => comment.id === action.payload.id,
      );
      if (post && index !== undefined && index !== -1) {
        post.comments[index] = action.payload.comment;
      }
    },
    commentRemoved: (
      state,
      action: PayloadAction<{ postId: string; id: string }>,
    ) => {
      const post = state.posts.find(
        (item) => item.id === action.payload.postId,
      );
      if (!post) return;
      post.comments = post.comments.filter(
        (comment) => comment.id !== action.payload.id,
      );
      recount(post);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getPosts.fulfilled, (state, action) => {
      // Posts added or removed locally shift the pages, so skip repeats.
      const known = new Set(state.posts.map((post) => post.id));
      state.posts.push(
        ...action.payload.posts.filter(
          (post: IPostExtended) => !known.has(post.id),
        ),
      );
      state.totalPostsNumber = action.payload.totalPostsNumber;
      state.status = action.payload.status;
      if (action.payload.status >= 200 && action.payload.status < 300) {
        state.loadedPages += 1;
      }
    });
    builder.addCase(createBasicPost.fulfilled, (state, action) => {
      if (action.payload) state.status = action.payload.status;
    });
    builder.addCase(createPostWithImage.fulfilled, (state, action) => {
      if (action.payload) state.status = action.payload.status;
    });
    builder.addCase(deletePost.fulfilled, (state, action) => {
      state.status = action.payload.status ?? state.status;
    });
    builder.addCase(getPost.fulfilled, (state, action) => {
      const postIndex = state.posts.findIndex(
        (post) => post.id === action.payload.post.id,
      );
      if (postIndex !== -1) {
        state.posts[postIndex] = {
          ...action.payload.post,
          clientKey: state.posts[postIndex].clientKey,
        };
      }
    });
  },
});

export default postSlice.reducer;

export const {
  resetPosts,
  postAdded,
  postReplaced,
  postRemoved,
  postRestored,
  reactionApplied,
  commentAdded,
  commentReplaced,
  commentRemoved,
} = postSlice.actions;
