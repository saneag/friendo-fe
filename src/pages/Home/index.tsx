import { Components } from 'components';
import { useDocumentTitle } from 'utils/useDocumentTitle';

const Home = () => {
  useDocumentTitle('Home');
  return (
    <Components.PageLayout heading="Home">
      <Components.PostList>
        <Components.AddPost />
      </Components.PostList>
    </Components.PageLayout>
  );
};

export default Home;
