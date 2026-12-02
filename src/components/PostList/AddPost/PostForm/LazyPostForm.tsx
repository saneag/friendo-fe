import { lazy, Suspense, type ComponentProps } from 'react';

// The rich-text editor is heavy, so it loads only when a form is opened.
const PostForm = lazy(() => import('./index'));

const LazyPostForm = (props: ComponentProps<typeof PostForm>) => (
  <Suspense fallback={null}>
    <PostForm {...props} />
  </Suspense>
);

export default LazyPostForm;
