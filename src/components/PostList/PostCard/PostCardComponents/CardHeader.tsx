import React from 'react';
import { Components } from 'components';
import EditButtons from '../EditButtons';
import { useAppSelector } from 'redux/store';
import { Link } from 'react-router-dom';
import { useIsOnProfileOf } from 'utils/useIsOnProfileOf';
import { useAuthor } from 'utils/useAuthor';
import { PostContext } from '../index';
import { convertDate } from 'utils/convertDate';

const CardHeader = () => {
  const user = useAppSelector((state) => state.userReducer.user);
  const { userPost } = React.useContext(PostContext);
  const profileLink = `/userProfile/${userPost.creatorId}`;
  const isOwnPost = userPost.creatorId === user.id;
  const isOnAuthorProfile = useIsOnProfileOf(userPost.creatorId);
  const author = useAuthor(userPost.creatorId, userPost.creator);

  const isEdited =
    new Date(userPost.updatedAt).getTime() -
      new Date(userPost.createdAt).getTime() >
    1000;

  const avatar = (
    <Components.ImageRenderer
      imageUrl={author.avatarUrl}
      type={'userAvatar'}
      alt={''}
      className="size-11 rounded-full object-cover"
    />
  );
  const authorName = `${author.firstName} ${author.lastName}`;

  return (
    <div className="flex items-center gap-3 px-4 pt-4">
      {isOnAuthorProfile ? (
        <div className="shrink-0">{avatar}</div>
      ) : (
        <Link
          to={profileLink}
          className="shrink-0"
          aria-label={`${authorName} profile`}
        >
          {avatar}
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        {isOnAuthorProfile ? (
          <span className="max-w-full self-start truncate font-semibold text-gray-900">
            {authorName}
          </span>
        ) : (
          <Link
            to={profileLink}
            className="max-w-full self-start truncate font-semibold text-gray-900 hover:underline"
          >
            {authorName}
          </Link>
        )}
        <span className="text-sm text-gray-600">
          {convertDate(userPost.createdAt)}
          {isEdited && (
            <span
              className="ml-1.5 text-gray-500 italic"
              title={'Edited ' + convertDate(userPost.updatedAt)}
            >
              · Edited
            </span>
          )}
        </span>
      </div>
      {isOwnPost && !userPost.isPending && (
        <div className="shrink-0">
          <EditButtons post={userPost} />
        </div>
      )}
    </div>
  );
};

export default CardHeader;
