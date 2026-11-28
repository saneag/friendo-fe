import { useAppSelector } from 'redux/store';
import { type IUserImage } from 'shared/interfaces/IUser';

/** The signed-in user's own posts and comments always show their live profile. */
export const useAuthor = (creatorId: string, creator: IUserImage) => {
  const user = useAppSelector((state) => state.userReducer.user);

  return creatorId === user.id
    ? {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatarUrl: user.avatarUrl,
      }
    : creator;
};
