import { Components } from 'components';
import { useDocumentTitle } from 'utils/useDocumentTitle';

const MyPosts = () => {
  useDocumentTitle('My posts');
  return (
    <Components.PageLayout heading="My posts">
      <Components.PostList />
    </Components.PageLayout>
  );
};

export default MyPosts;
