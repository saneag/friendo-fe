import { createSlice } from '@reduxjs/toolkit';

import { type IPostExtended } from 'shared/interfaces/IPost';
import {
  commentAdded,
  commentRemoved,
  commentReplaced,
  postAdded,
  postRemoved,
  postReplaced,
  postRestored,
  reactionApplied,
  resetPosts,
} from './post/postActions';
import {
  addPostImage,
  deletePostImage,
  getPost,
  getPosts,
} from './post/postQueries';
import {
  createBasicPost,
  createPostWithImage,
  deletePost,
  editPost,
} from './post/postMutations';
import { addComment, reactToPost } from './post/postReactions';

export {
  addComment,
  addPostImage,
  commentAdded,
  commentRemoved,
  commentReplaced,
  createBasicPost,
  createPostWithImage,
  deletePost,
  deletePostImage,
  editPost,
  getPost,
  getPosts,
  postAdded,
  postRemoved,
  postReplaced,
  postRestored,
  reactionApplied,
  reactToPost,
  resetPosts,
};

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
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(resetPosts, (state) => {
      state.posts = [];
      state.totalPostsNumber = 0;
      state.loadedPages = 0;
      state.status = 200;
    });
    builder.addCase(postAdded, (state, action) => {
      state.posts.unshift(action.payload);
      state.totalPostsNumber += 1;
    });
    builder.addCase(postReplaced, (state, action) => {
      const index = state.posts.findIndex(
        (post) => post.id === action.payload.id,
      );
      if (index !== -1 && action.payload.post) {
        state.posts[index] = action.payload.post;
      }
    });
    builder.addCase(postRemoved, (state, action) => {
      const before = state.posts.length;
      state.posts = state.posts.filter((post) => post.id !== action.payload);
      if (state.posts.length < before) state.totalPostsNumber -= 1;
    });
    builder.addCase(postRestored, (state, action) => {
      if (state.posts.some((post) => post.id === action.payload.post.id))
        return;
      state.posts.splice(action.payload.index, 0, action.payload.post);
      state.totalPostsNumber += 1;
    });
    // Same rules as the server: repeat to undo, other kind to switch.
    builder.addCase(reactionApplied, (state, action) => {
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
    });
    builder.addCase(commentAdded, (state, action) => {
      const post = state.posts.find(
        (item) => item.id === action.payload.postId,
      );
      if (!post) return;
      post.comments.unshift(action.payload.comment);
      recount(post);
    });
    builder.addCase(commentReplaced, (state, action) => {
      const post = state.posts.find(
        (item) => item.id === action.payload.postId,
      );
      const index = post?.comments.findIndex(
        (comment) => comment.id === action.payload.id,
      );
      if (post && index !== undefined && index !== -1) {
        post.comments[index] = action.payload.comment;
      }
    });
    builder.addCase(commentRemoved, (state, action) => {
      const post = state.posts.find(
        (item) => item.id === action.payload.postId,
      );
      if (!post) return;
      post.comments = post.comments.filter(
        (comment) => comment.id !== action.payload.id,
      );
      recount(post);
    });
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
