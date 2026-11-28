import { type IUserImage } from './IUser';

export interface IComment {
  id: string;
  postId: string;
  creatorId: string;
  content: string;
  creator: IUserImage;
  createdAt: string;
  updatedAt: string;
}
