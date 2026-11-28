import { type IUserImage } from './IUser';
import { type IComment } from './IComment';

export interface IPost {
  title: string;
  content: string;
  creator: IUserImage;
}

export interface IPostImage extends IPost {
  image: string;
}

export interface IPostLikeComment extends IPost {
  reactions: IPostReaction[];
  comments: IComment[];
  numberOfLikes: number;
  numberOfDislikes: number;
  numberOfComments: number;
}

export interface IPostExtended extends IPostLikeComment, IPostImage {
  creatorId: string;
  id: string;
  createdAt: string;
  updatedAt: string;
  // Set while the server has not confirmed a new post yet.
  isPending?: boolean;
  // Keeps the React key stable when a temporary id becomes the real one.
  clientKey?: string;
}

export interface IPostReaction {
  id: string;
  userId: string;
  like?: boolean;
  dislike?: boolean;
}
