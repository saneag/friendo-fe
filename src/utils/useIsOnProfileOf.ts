import { useLocation } from 'react-router-dom';
import { useAppSelector } from 'redux/store';

/** True when the current page is already the profile of the given user. */
export const useIsOnProfileOf = (userId: string) => {
  const { pathname } = useLocation();
  const currentUserId = useAppSelector((state) => state.userReducer.user.id);

  return (
    pathname === `/userProfile/${userId}` ||
    pathname === `/myPosts/${userId}` ||
    (userId === currentUserId && pathname === '/userProfile')
  );
};
