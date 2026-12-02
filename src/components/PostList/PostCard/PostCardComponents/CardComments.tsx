import React from 'react';
import { PostContext } from '../index';
import { Components } from '../../../index';
import { convertDate } from '../../../../utils/convertDate';
import { type IComment } from 'shared/interfaces/IComment';
import { Link } from 'react-router-dom';
import { useIsOnProfileOf } from '../../../../utils/useIsOnProfileOf';
import { useAuthor } from '../../../../utils/useAuthor';

const CardComments = () => {
  const { userPost } = React.useContext(PostContext);

  return (
    <div
      className={`${userPost.numberOfComments > 0 && 'border-t border-gray-200'} ${
        userPost.numberOfComments > 3 &&
        'h-60 scrollbar overflow-y-scroll shadow-inner'
      }`}
    >
      {userPost.comments.map((comment) => (
        <CommentRow key={comment.id} comment={comment} />
      ))}
    </div>
  );
};

const CommentRow = ({ comment }: { comment: IComment }) => {
  const isOnAuthorProfile = useIsOnProfileOf(comment.creatorId);
  const author = useAuthor(comment.creatorId, comment.creator);
  const profileLink = `/userProfile/${comment.creatorId}`;
  const avatar = (
    <Components.ImageRenderer
      imageUrl={author.avatarUrl}
      type={'userAvatar'}
      alt={'userAvatar'}
      className={'size-9 rounded-full object-cover'}
    />
  );
  const authorName = `${author.firstName} ${author.lastName}`;

  return (
    <div className="flex gap-3 border-b border-gray-200 px-4 py-3 last:border-b-0">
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
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          {isOnAuthorProfile ? (
            <span className="font-semibold text-gray-900">{authorName}</span>
          ) : (
            <Link
              to={profileLink}
              className="font-semibold text-gray-900 hover:underline"
            >
              {authorName}
            </Link>
          )}
          <span className="text-sm text-gray-600">
            {convertDate(comment.createdAt)}
          </span>
        </div>
        <span className="wrap-break-word whitespace-pre-wrap text-gray-900">
          {comment.content}
        </span>
      </div>
    </div>
  );
};

export default CardComments;
