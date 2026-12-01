import React from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useParams } from 'react-router';

import { useAppDispatch, useAppSelector } from 'redux/store';
import { getPosts, resetPosts } from 'redux/slices/postSlice';

import PostCard from './PostCard';
import { type IPostExtended } from '../../shared/interfaces/IPost';
import PostListSkeleton from './PostListSkeleton';
import SearchPost from '../SearchPost';

interface IPostList {
  children?: React.ReactNode;
  className?: string;
  // Author to list posts for. Falls back to the `:id` route param.
  creatorId?: string;
}

const PostList = ({ children, className, creatorId: authorId }: IPostList) => {
  const dispatch = useAppDispatch();
  const params = useParams();
  const creatorId = authorId ?? params.id;

  const posts = useAppSelector((state) => state.postReducer.posts);
  const totalPostsNumber = useAppSelector(
    (state) => state.postReducer.totalPostsNumber,
  );
  const [search, setSearch] = React.useState('');
  const page = useAppSelector((state) => state.postReducer.loadedPages);
  const [loaded, setLoaded] = React.useState(false);

  const fetchPosts = React.useCallback(
    async (limit = 10) => {
      try {
        dispatch(resetPosts());
        await dispatch(getPosts({ limit, page: 1, search, creatorId }));
      } catch (error) {
        console.error(error);
      } finally {
        setLoaded(true);
      }
    },
    [dispatch, search, creatorId],
  );

  const fetchMorePosts = React.useCallback(async () => {
    try {
      await dispatch(
        getPosts({ limit: 10, page: page + 1, search, creatorId }),
      );
    } catch (error) {
      console.error(error);
    }
  }, [dispatch, page, search, creatorId]);

  React.useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <div
      className={`flex w-full max-w-2xl flex-col gap-10 justify-self-center ${className ?? ''}`}
    >
      <div className="flex items-center justify-end gap-3">
        <SearchPost setSearch={setSearch} />
        {children}
      </div>
      {loaded && posts.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-600 shadow-sm">
          {search ? 'No posts match your search.' : 'No posts yet.'}
        </div>
      )}
      <InfiniteScroll
        next={fetchMorePosts}
        hasMore={posts.length < totalPostsNumber}
        loader={<PostListSkeleton />}
        dataLength={posts.length}
        className="flex flex-col gap-10"
      >
        {posts.map((post: IPostExtended) => (
          <PostCard key={post.clientKey ?? post.id} post={post} />
        ))}
      </InfiniteScroll>
    </div>
  );
};

export default PostList;
